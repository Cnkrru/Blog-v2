import { PHOTO_LIST } from '../../config/photo.config.ts'
import { escapeHtml } from '../utils/html.ts'

/* ====================<html-template>==================== */
// 相册卡片：封面 + 名称 + 张数
const ALBUM_CARD = (id: string, cover: string, name: string, count: number): string =>
  `<button class="album-card" data-album="${id}">
  <img class="album-cover" src="${cover}" alt="${name}" loading="lazy" />
  <div class="album-info">
    <div class="album-name">${name}</div>
  </div>
  <span class="album-count">${count} 张</span>
</button>`

// 照片缩略项：携带灯箱所需的地址 / 描述 / 拍摄时间与序号
const PHOTO_ITEM = (src: string, alt: string, caption: string, shotAt: string, index: number): string =>
  `<button class="photo-item" data-src="${src}" data-alt="${alt}" data-caption="${caption}" data-shot="${shotAt}" data-index="${index}">
  <img src="${src}" alt="${alt}" loading="lazy" />
</button>`

// 灯箱：关闭、前后切换、大图与说明
const VIEWER = `  <div class="viewer is-hidden" data-viewer>
    <button class="viewer-close" data-viewer-close>×</button>
    <button class="viewer-side viewer-prev" data-viewer-prev>‹</button>
    <img class="viewer-img" alt="" />
    <button class="viewer-side viewer-next" data-viewer-next>›</button>
    <div class="viewer-meta">
      <div class="viewer-caption"></div>
      <div class="viewer-sub"></div>
      <div class="viewer-count"></div>
    </div>
  </div>`

// 相册详情：返回头部 + 照片网格 + 灯箱
const ALBUM_DETAIL = (id: string, name: string, count: number, photos: string): string =>
  `<div class="album-detail is-hidden" data-album-detail="${id}">
  <div class="album-head">
    <button class="back-btn" data-album-back>返回</button>
    <div class="album-title">
      <div class="album-name">${name}</div>
      <div class="album-desc">${count} 张照片</div>
    </div>
  </div>
  <div class="photo-gallery">
${photos}
  </div>
${VIEWER}
</div>`

/* ====================<photo>==================== */
/*
 * fn:生成相册卡片列表
 * des:逐个相册取首图作封面，输出卡片并以换行拼接
 * type:public
 * param:无
 * return：相册卡片 HTML 字符串
 */
export function albumCardsHtml(): string {
  return PHOTO_LIST.map((album) => {
    const cover = album.images[0]?.src ?? ''
    return ALBUM_CARD(
      escapeHtml(album.id),
      escapeHtml(cover),
      escapeHtml(album.name),
      album.images.length,
    )
  }).join('\n')
}

/*
 * fn:生成相册详情列表
 * des:逐个相册渲染照片缩略项并包进详情容器，同时挂上灯箱
 * type:public
 * param:无
 * return：相册详情 HTML 字符串
 */
export function albumDetailsHtml(): string {
  return PHOTO_LIST.map((album) => {
    const photos = album.images
      .map((image, index) =>
        PHOTO_ITEM(
          escapeHtml(image.src),
          escapeHtml(image.alt),
          escapeHtml(image.caption),
          escapeHtml(image.shotAt),
          index,
        ),
      )
      .join('\n')
    return ALBUM_DETAIL(
      escapeHtml(album.id),
      escapeHtml(album.name),
      album.images.length,
      photos,
    )
  }).join('\n')
}
