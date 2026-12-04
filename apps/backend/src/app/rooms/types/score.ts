/**
 * 科学スコア（シンボルごとの枚数）
 */
export interface ScienceScore {
  /** 歯車の数 */
  readonly gear: number;
  /** コンパスの数 */
  readonly compass: number;
  /** 石版の数 */
  readonly tablet: number;
}

/**
 * ルームで保持する1ユーザー分のスコア
 */
export interface Score {
  /** ユーザー名 */
  readonly username: string;
  /** 市民スコア */
  readonly civilScore: number;
  /** 軍事スコア（負値あり） */
  readonly militaryScore: number;
  /** 科学スコア */
  readonly scienceScore: ScienceScore;
  /** 商業スコア */
  readonly commercialScore: number;
  /** ギルドスコア */
  readonly guildScore: number;
  /** 都市スコア */
  readonly cityScore: number;
  /** リーダースコア */
  readonly leaderScore: number;
  /** コインスコア */
  readonly coinScore: number;
  /** 七不思議スコア */
  readonly wonderScore: number;
}
