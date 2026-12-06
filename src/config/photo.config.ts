import type { PhotoAlbum } from '../type.node.ts'

// 图集配置：每项为一个相册，images 顺序即展示顺序
export const PHOTO_LIST: PhotoAlbum[] = [
  {
    id: '东电',
    name: '东电',
    images: [
      {
        src: 'https://cdn.jsdelivr.net/gh/cnkrru/static/blog/photo/东电/东电-1-26-11-04-教室里睡觉的猫.webp',
        alt: '东电 1 教室里睡觉的猫',
        caption: '教室里睡觉的猫',
        shotAt: '2026-11-04',
      },
      {
        src: 'https://cdn.jsdelivr.net/gh/cnkrru/static/blog/photo/东电/东电-2-26-11-06石头楼.jpg',
        alt: '东电 2 石头楼',
        caption: '石头楼',
        shotAt: '2026-11-06',
      },
    ],
  },
  {
    id: '娱乐',
    name: '娱乐',
    images: [
      {
        src: 'https://cdn.jsdelivr.net/gh/cnkrru/static/blog/photo/娱乐/2026-11-20-和朋友一起看《海上钢琴家》.jpg',
        alt: '娱乐 1 和朋友一起看《海上钢琴家》',
        caption: '和朋友一起看《海上钢琴家》',
        shotAt: '2026-11-20',
      },
    ],
  },
]
