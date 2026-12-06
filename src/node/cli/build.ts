/* 站点构建入口：读取 posts 与模板，生成 dist 下的全站页面、SEO 文件与静态资源 */
import { readdir, readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, resolve, basename, extname } from 'node:path'
import matter from 'gray-matter'
import { build as esbuild } from 'esbuild'
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../../config/config.ts'
import type { Heading, Post, SeoInput } from '../../type.node.ts'
import { albumCardsHtml, albumDetailsHtml } from '../components/Photo.ts'
import { backTopHtml } from '../components/BackToTop.ts'
import { categoryViewHtml } from '../components/Category.ts'
import { heatmapHtml } from '../components/HitMap.ts'
import { linkInfoHtml, linkPagerHtml, linkPagesHtml } from '../components/Link.ts'
import { historyHtml, updateBlockHtml } from '../components/PostEdit.ts'
import { postNavHtml } from '../components/PostNav.ts'
import { POST_PAGE_SIZE, pagerHtml, postCardsHtml } from '../components/PostList.ts'
import { tagCloudHtml, tagPanelsHtml } from '../components/Tag.ts'
import { tocFabHtml, tocListHtml } from '../components/PostToc.ts'
import { createMdInstance, setupHighlighter } from '../md/index.ts'
import { articleJsonLd, searchJson, seoValues } from '../seo/meta.ts'
import { rssXml } from '../seo/rss.ts'
import { sitemapXml } from '../seo/sitemap.ts'
import { toHistory, toTags, toText } from '../utils/frontmatter.ts'
import { escapeHtml } from '../utils/html.ts'
import { setPageKey } from '../utils/pageKey.ts'
import { uniqueSlug } from '../utils/slug.ts'
import { render } from '../utils/template.ts'
import { countWords } from '../utils/wordCount.ts'
import { fail, label, link, muted, success } from '../utils/term.ts'

const ROOT = fileURLToPath(new URL('../../..', import.meta.url))
const POSTS_DIR = join(ROOT, 'posts')
const WEB_DIR = join(ROOT, 'src', 'web')
const HTML_DIR = join(WEB_DIR, 'template')
const DIST_DIR = join(ROOT, 'dist')
const ASSETS_DIR = join(ROOT, 'src', 'assets')
const MEDIA_DIR = join(ASSETS_DIR, 'media')

const md = createMdInstance()

/* ====================<markdown>==================== */
/*
 * fn:解析 Markdown
 * des:解析正文为 HTML，为每个标题生成唯一锚点 id 并收集标题层级
 * type:private
 * param:source Markdown 原文
 * return：渲染后的 HTML 与标题数组
 */
function parseMarkdown(source: string): { html: string; headings: Heading[] } {
  const tokens = md.parse(source, {})
  const headings: Heading[] = []
  const used = new Map<string, number>()

  tokens.forEach((token, index) => {
    if (token.type !== 'heading_open') return
    const inline = tokens[index + 1]
    const text = (inline?.content ?? '').trim()
    const id = uniqueSlug(text, used)
    token.attrSet('id', id)
    headings.push({ id, text, level: Number(token.tag.slice(1)) })
  })

  return { html: md.renderer.render(tokens, md.options, {}), headings }
}

/*
 * fn:加载文章
 * des:读取 posts 目录的 md 文件，先预加载 shiki 语法再逐篇解析并归一 frontmatter，最后按 order 升序排序
 * type:private
 * param:无
 * return：文章数组
 */
async function loadPosts(): Promise<Post[]> {
  const files = (await readdir(POSTS_DIR)).filter((name) => extname(name) === '.md')
  const raws = await Promise.all(
    files.map(async (file) => ({ file, raw: await readFile(join(POSTS_DIR, file), 'utf8') })),
  )
  // 先扫描围栏语言并加载 shiki 语法，后面的同步渲染才能高亮
  await setupHighlighter(raws.map(({ raw }) => matter(raw).content))

  const posts: Post[] = []

  for (const [index, { file, raw }] of raws.entries()) {
    const { data, content } = matter(raw)
    setPageKey(basename(file, '.md'))
    const parsed = parseMarkdown(content)
    const { wordCount, readingTime } = countWords(parsed.html)
    posts.push({
      slug: basename(file, '.md'),
      order: Number(data.order) || index + 1,
      title: toText(data.title) || basename(file, '.md'),
      date: toText(data.date),
      updated: toText(data.updated),
      category: toText(data.category) || '未分类',
      tags: toTags(data.tags),
      description: toText(data.description),
      keywords: toText(data.keywords),
      history: toHistory(data.history),
      headings: parsed.headings,
      wordCount,
      readingTime,
      content: parsed.html,
    })
  }

  // 原站按 frontmatter 的 order 升序排，文章列表与上一篇/下一篇都用这个顺序
  return posts.sort((a, b) => a.order - b.order)
}

/*
 * fn:构建站点
 * des:读取模板与文章，清空并重建 dist，输出各页面、sitemap、rss 与静态资源
 * type:public
 * param:无
 * return：无
 */
async function build() {
  /*
   * fn:读取模板
   * des:按名称读取 template 目录下的 HTML 模板
   * type:private
   * param:name 模板文件名
   * return：模板文本
   */
  const read = (name: string) => readFile(join(HTML_DIR, `${name}.html`), 'utf8')
  const [
    layout,
    indexLayout,
    indexTpl,
    postlistTpl,
    postTpl,
    categoryTpl,
    tagTpl,
    linkTpl,
    photoTpl,
    aboutTpl,
    settingTpl,
    notFoundTpl,
  ] = await Promise.all([
    read('layout/layout'),
    read('layout/layout-index'),
    read('index'),
    read('postlist'),
    read('post'),
    read('category'),
    read('tag'),
    read('link'),
    read('photo'),
    read('about'),
    read('setting'),
    read('404'),
  ])

  const posts = await loadPosts()

  await rm(DIST_DIR, { recursive: true, force: true })
  await mkdir(join(DIST_DIR, 'post'), { recursive: true })
  await mkdir(join(DIST_DIR, 'assets'), { recursive: true })

  /*
   * fn:渲染页面
   * des:把片段填入布局并注入 SEO 字段、搜索 JSON 与额外片段
   * type:private
   * param:fragment 页面片段；values 片段占位符；seo SEO 输入；extra 额外片段
   * return：完整页面 HTML
   */
  const page = (fragment: string, values: Record<string, string>, seo: SeoInput, extra = '') =>
    render(layout, {
      ...seoValues(seo),
      ROOT: './',
      CONTENT: render(fragment, values),
      EXTRA: extra,
      POSTS_JSON: searchJson(posts, './'),
    })

  /* ====================<post>==================== */
  for (const [index, post] of posts.entries()) {
    const route = `/post/${post.slug}.html`
    const content = render(postTpl, {
      POST_TITLE: escapeHtml(post.title),
      WORD_COUNT: String(post.wordCount),
      READING_TIME: String(post.readingTime),
      POST_DATE: escapeHtml(post.date),
      UPDATE_BLOCK: updateBlockHtml(post),
      HISTORY_BLOCK: historyHtml(post),
      CONTENT: post.content,
      POST_NAV: postNavHtml(posts, index),
      TOC_LIST: tocListHtml(post),
      SHARE_URL: `${SITE_URL}${route}`,
      SHARE_TITLE: escapeHtml(post.title),
    })

    const extra = `${backTopHtml()}
${tocFabHtml(post)}`

    const html = render(layout, {
      ...seoValues({
        title: `${post.title} - ${SITE_TITLE}`,
        description: post.description || SITE_DESCRIPTION,
        route,
        type: 'article',
        jsonLd: articleJsonLd(post, `${SITE_URL}${route}`),
        publishedTime: post.date,
        updatedTime: post.updated,
        tags: post.tags,
      }),
      ROOT: '../',
      CONTENT: content,
      EXTRA: extra,
      POSTS_JSON: searchJson(posts, '../'),
    })

    await writeFile(join(DIST_DIR, 'post', `${post.slug}.html`), html)
  }

  /* ====================<index>==================== */
  const indexHtml = render(indexLayout, {
    ...seoValues({ title: SITE_TITLE, description: SITE_DESCRIPTION, route: '/' }),
    ROOT: './',
    CONTENT: render(indexTpl, { HEATMAP: heatmapHtml(posts) }),
    POSTS_JSON: searchJson(posts, './'),
  })
  await writeFile(join(DIST_DIR, 'index.html'), indexHtml)

  /* ====================<postlist>==================== */
  const pageNum = Math.max(1, Math.ceil(posts.length / POST_PAGE_SIZE))
  await writeFile(
    join(DIST_DIR, 'postlist.html'),
    page(
      postlistTpl,
      {
        POST_CARDS: postCardsHtml(posts),
        PAGER: pagerHtml(pageNum, 1),
        PAGE_NUM: String(pageNum),
      },
      {
        title: `文章列表 - ${SITE_TITLE}`,
        description: '按时间浏览博客的全部文章，涵盖前端、后端与硬件的学习笔记与项目实践。',
        route: '/postlist.html',
      },
    ),
  )

  /* ====================<category>==================== */
  await writeFile(
    join(DIST_DIR, 'category.html'),
    page(
      categoryTpl,
      {
        VIEW_0: categoryViewHtml(posts, 0),
        VIEW_1: categoryViewHtml(posts, 1),
        VIEW_2: categoryViewHtml(posts, 2),
      },
      { title: `分类归档 - ${SITE_TITLE}`, description: '按分类、年份、月份归档浏览博客的全部文章。', route: '/category.html' },
    ),
  )

  /* ====================<tag>==================== */
  await writeFile(
    join(DIST_DIR, 'tag.html'),
    page(
      tagTpl,
      { TAG_CLOUD: tagCloudHtml(posts), TAG_PANELS: tagPanelsHtml(posts) },
      { title: `标签 - ${SITE_TITLE}`, description: '按标签浏览博客的全部文章。', route: '/tag.html' },
    ),
  )

  /* ====================<link>==================== */
  await writeFile(
    join(DIST_DIR, 'link.html'),
    page(
      linkTpl,
      { LINK_PAGES: linkPagesHtml(), LINK_PAGER: linkPagerHtml(), LINK_INFO: linkInfoHtml() },
      { title: `友情链接 - ${SITE_TITLE}`, description: '博客的友情链接，收录一些值得访问的站点。', route: '/link.html' },
    ),
  )

  /* ====================<photo>==================== */
  await writeFile(
    join(DIST_DIR, 'photo.html'),
    page(
      photoTpl,
      { ALBUM_CARDS: albumCardsHtml(), ALBUM_DETAILS: albumDetailsHtml() },
      { title: `图集 - ${SITE_TITLE}`, description: '博客的图集，按主题收录照片。', route: '/photo.html' },
    ),
  )

  /* ====================<about>==================== */
  await writeFile(
    join(DIST_DIR, 'about.html'),
    page(aboutTpl, {}, { title: `关于我 - ${SITE_TITLE}`, description: 'Cnkrru 的个人简介、技术栈与联系方式。', route: '/about.html' }),
  )

  /* ====================<setting>==================== */
  await writeFile(
    join(DIST_DIR, 'setting.html'),
    page(settingTpl, {}, { title: `设置 - ${SITE_TITLE}`, description: '调整博客的主题风格、布局、背景与透明度等外观设置。', route: '/setting.html' }),
  )

  /* ====================<404>==================== */
  await writeFile(
    join(DIST_DIR, '404.html'),
    page(
      notFoundTpl,
      {},
      {
        title: `页面不存在 - ${SITE_TITLE}`,
        description: '你访问的页面可能已被移除或地址有误。',
        route: '/404.html',
        robots: 'noindex, follow',
      },
    ),
  )

  /* ====================<seo>==================== */
  await writeFile(join(DIST_DIR, 'sitemap.xml'), sitemapXml(posts))
  await writeFile(join(DIST_DIR, 'rss.xml'), rssXml(posts))

  /* ====================<assets>==================== */
  const cssFiles = [
    'common.css',
    'layout/var.css',
    'layout/default.css',
    'layout/card.css',
    'layout/immersive.css',
    'theme/color.css',
    'theme/_sakura.css',
    'theme/_purple.css',
    'theme/_ink.css',
    'theme/_cyan.css',
    'theme/_blue.css',
    'theme/bg.css',
    'content.css',
    'component/layout.css',
    'component/loading-bar.css',
    'component/header.css',
    'component/search.css',
    'component/music.css',
    'component/sidebar.css',
    'component/footer.css',
    'component/index.css',
    'component/hitmap.css',
    'component/post-cover.css',
    'component/post.css',
    'component/post-status.css',
    'component/post-edit.css',
    'component/post-share.css',
    'component/toast.css',
    'component/post-nav.css',
    'component/post-comment.css',
    'component/post-toc.css',
    'component/back-to-top.css',
    'component/component-common.css',
    'page/page-common.css',
    'page/postlist.css',
    'page/category.css',
    'page/tag.css',
    'page/link.css',
    'page/photo.css',
    'page/setting.css',
    'page/404.css',
  ]
  const cssParts = await Promise.all(cssFiles.map((file) => readFile(join(WEB_DIR, 'css', file), 'utf8')))
  await writeFile(join(DIST_DIR, 'assets/style.css'), cssParts.join('\n'))
  for (const file of ['avator.webp', 'background.webp', 'bg.mp4']) {
    await copyFile(join(MEDIA_DIR, file), join(DIST_DIR, 'assets', file))
  }
  // 站点图标与社交分享封面：取自 src/assets
  for (const file of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'og-cover.png']) {
    await copyFile(join(ASSETS_DIR, file), join(DIST_DIR, file))
  }
  // robots.txt 常驻 src/web，构建时原样复制
  await copyFile(join(WEB_DIR, 'robots.txt'), join(DIST_DIR, 'robots.txt'))
  await esbuild({
    entryPoints: [join(WEB_DIR, 'ts/main.ts')],
    outfile: join(DIST_DIR, 'assets/main.js'),
    bundle: true,
    format: 'esm',
    target: 'es2020',
    minify: true,
    logLevel: 'silent',
  })

  console.log(
    `${label('build')} ${success(`生成 ${posts.length} 篇文章 + 9 个页面`)} ${muted('→')} ${link(resolve(DIST_DIR))}`,
  )
}

export { build }

const isMain = process.argv[1] ? resolve(process.argv[1]) === fileURLToPath(import.meta.url) : false
if (isMain) {
  build().catch((error) => {
    console.error(`${label('build')} ${fail('失败:')}`, error)
    process.exitCode = 1
  })
}
