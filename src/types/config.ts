export interface SearchBoost {
  title: number;
  tags: number;
  body: number;
}

export interface ObsidianKbConfig {
  vaultPath: string;
  remote: string;
  defaultBranch: string;
  autoPullBeforeRead: boolean;
  autoPushAfterWrite: boolean;
  defaultAuthor: string;
  commitPrefix: string;
  search: {
    boost: SearchBoost;
    fuzzy: number;
  };
}
