/** キャンパスビューに登場する生徒・先生のシンボル（吹き出しコメント用） */
export interface CampusPerson {
  id: string;
  name: string;
  role: string;
  kind: 'student' | 'teacher';
  /** Tailwind のグラデーションクラス（from-… to-…） */
  avatar: string;
  messages: string[];
}

export const CAMPUS_PEOPLE: CampusPerson[] = [
  {
    id: 'yui',
    name: 'ゆい',
    role: '中1',
    kind: 'student',
    avatar: 'from-rose-400 to-pink-500',
    messages: [
      '新校舎きれいだね！',
      '図書室で本を借りてみたよ',
      '次の模試、ドキドキする…',
      '友だちがたくさんできたよ',
      '自習室が快適！',
    ],
  },
  {
    id: 'ren',
    name: 'レン',
    role: '高1',
    kind: 'student',
    avatar: 'from-sky-400 to-blue-500',
    messages: [
      '模試近いな、がんばろう',
      '先取りの授業、おもしろい',
      'グラウンドでリフレッシュしよう',
      'SNSで学校のこと見つけたよ',
    ],
  },
  {
    id: 'mio',
    name: 'みお',
    role: '中1',
    kind: 'student',
    avatar: 'from-amber-400 to-orange-500',
    messages: [
      '説明会、たくさん人来てたね',
      '図書室の新しい本、読みたいな',
      '部活と勉強の両立、むずかしい…',
      'ICTの授業はわかりやすい！',
    ],
  },
  {
    id: 'sato',
    name: '佐藤先生',
    role: '数学',
    kind: 'teacher',
    avatar: 'from-indigo-400 to-violet-500',
    messages: [
      '今日の授業は反応がいいね',
      '模試の結果が楽しみだ',
      '自習室がにぎわってきたね',
      '基礎を大切にしていこう',
    ],
  },
  {
    id: 'takahashi',
    name: '高橋先生',
    role: '英語',
    kind: 'teacher',
    avatar: 'from-emerald-400 to-teal-500',
    messages: [
      '先取り学習も少しずつ慣れてきた',
      '探究の時間は生徒が生き生きしている',
      '説明会で学校の魅力を伝えたい',
      '読解力がしっかり伸びているね',
    ],
  },
];
