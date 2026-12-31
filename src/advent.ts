export interface AdventItem {
  text: string
  /** optional YouTube link — watch?v=, youtu.be/, embed/ or bare video id */
  youtube?: string
  /** optional image link shown in a modal */
  image?: string
}

export const adventItems: AdventItem[] = [
  {
    text: 'A paper star folded at midnight',
    image: 'https://i.pinimg.com/originals/bd/1a/90/bd1a903c399c82452b87017396e47a70.jpg',
  },
  {
    text: 'Ocean, moss, and the wild',
    youtube: '67vbA5ZJdKQ',
  },
  {
    text: 'A candle that never burns down',
    image: 'https://i.pinimg.com/736x/d3/da/7b/d3da7bd1c71b07a8bc2e0a1e47ab4743.jpg',
  },
  {
    text: 'A dark wood',
    youtube: 'VlRwxOcqwjQ',
  },
  {
    text: 'A house in snow',
    image: 'https://i.pinimg.com/originals/de/13/a8/de13a83f02ee65359dbcaec9edf062f7.jpg',
  },
  {
    text: 'Epic magic',
    youtube: 'ETlOSBR92Fs',
  },
  {
    text: 'A tree in mist',
    image: 'https://i.pinimg.com/originals/e7/c4/5c/e7c45c4a96e1a46ac7aa7dba6119e90c.jpg?nii=t',
  },
  {
    text: 'Old but powerful',
    youtube: 'taE3PwurhYM',
  },
]
