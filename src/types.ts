export type StoredSession = {
  serverUrl: string;
  serverId?: string;
  serverName?: string;
  userId?: string;
  userName?: string;
  accessToken?: string;
  lastAuthenticatedAt?: number;
};

export type JellyfinCredentials = {
  Servers: Array<{
    Id: string;
    Name: string;
    ManualAddress: string;
    LocalAddress: string;
    LastConnectionMode: 'Manual';
    UserId: string;
    AccessToken: string;
    DateLastAccessed: number;
  }>;
};
