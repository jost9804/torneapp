import { getToken } from './session';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export type TournamentFormat = 'ROUND_ROBIN' | 'ROUND_ROBIN_HOME_AWAY';
export type TournamentStatus = 'DRAFT' | 'ACTIVE' | 'FINISHED';
export type MatchStatus = 'SCHEDULED' | 'PLAYED';
export type Role = 'ADMIN' | 'REFEREE' | 'COACH' | 'PLAYER';
export type MembershipStatus = 'PENDING' | 'ACTIVE';
export type CardType = 'YELLOW' | 'RED';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  /** null until the emailed code is entered; creating and joining need it */
  emailVerifiedAt: string | null;
}

export interface Session {
  token: string;
  user: User;
}

/** The signed-in user's relation to one tournament */
export interface ViewerMembership {
  id: string;
  role: Role;
  status: MembershipStatus;
  teamId: string | null;
  playerId: string | null;
}

export interface Membership extends ViewerMembership {
  tournamentId: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl: string | null; email?: string };
  team: { id: string; name: string } | null;
  player: { id: string; name: string; number: number | null } | null;
}

export interface PlayerRequest {
  id: string;
  name: string;
  number: number | null;
  position: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  team: { id: string; name: string };
  requestedBy: { id: string; name: string };
}

export interface Tournament {
  id: string;
  name: string;
  sport: 'FOOTBALL_11';
  format: TournamentFormat;
  status: TournamentStatus;
  rulesPdfPath: string | null;
  /** Path under the API, e.g. `/images/…`; resolve with `imageUrl()` */
  imageUrl: string | null;
  createdAt: string;
  _count?: { teams: number; matches: number; likes: number; follows: number };
  /** null when nobody is signed in */
  viewer?: {
    liked: boolean;
    followed: boolean;
    memberships: ViewerMembership[];
  } | null;
}

export interface Player {
  id: string;
  name: string;
  number: number | null;
  position: string | null;
  teamId: string;
}

export interface Team {
  id: string;
  name: string;
  crestUrl: string | null;
  /** The club this entry belongs to; null for teams from before clubs existed */
  clubId: string | null;
  finalPosition: number | null;
  tournamentId: string;
  players: Player[];
}

export type ClubRole = 'OWNER' | 'ADMIN' | 'COACH' | 'SPOKESPERSON' | 'CAPTAIN';
export type AssignableClubRole = Exclude<ClubRole, 'OWNER'>;

export interface ClubSummary {
  id: string;
  name: string;
  crestUrl: string | null;
  _count: { entries: number };
  /** Only on `mine` lists: the viewer's roles */
  members?: { role: ClubRole }[];
}

export interface ClubMember {
  id: string;
  role: ClubRole;
  user: { id: string; name: string; avatarUrl: string | null };
}

export interface ClubPlayer {
  id: string;
  name: string;
  number: number | null;
  position: string | null;
}

export interface Club {
  id: string;
  name: string;
  crestUrl: string | null;
  nameChangedAt: string;
  nameChangeAvailableAt: string;
  createdAt: string;
  members: ClubMember[];
  players: ClubPlayer[];
  viewerRoles: ClubRole[];
}

export interface ClubHistoryEntry {
  teamId: string;
  teamName: string;
  crestUrl: string | null;
  /** Final place once finished; the current one while it is played; null in drafts */
  position: number | null;
  tournament: {
    id: string;
    name: string;
    status: TournamentStatus;
    imageUrl: string | null;
    createdAt: string;
    teams: number;
  };
}

export interface EntryRequest {
  id: string;
  clubId: string;
  tournamentId: string;
  createdAt: string;
  club: { id: string; name: string; crestUrl: string | null };
  requestedBy: { id: string; name: string };
}

export interface MatchGoal {
  id: string;
  playerId: string;
  minute: number | null;
  player: { id: string; name: string; teamId: string };
}

export interface MatchCard {
  id: string;
  playerId: string;
  type: CardType;
  minute: number | null;
  player: { id: string; name: string; teamId: string };
}

export interface Match {
  id: string;
  round: number;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { id: string; name: string; crestUrl: string | null };
  awayTeam: { id: string; name: string; crestUrl: string | null };
  goals: MatchGoal[];
  cards: MatchCard[];
  observations: string | null;
  referee: { id: string; name: string } | null;
}

export interface StandingsRow {
  teamId: string;
  teamName: string;
  crestUrl: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface TopScorer {
  playerId: string;
  playerName: string;
  teamId: string | null;
  teamName: string | null;
  goals: number;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    const token = getToken();
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        ...(init?.body && !(init.body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    // fetch only rejects when the server can't be reached
    throw new Error('No hay conexión con el servidor. Revisa tu red e inténtalo de nuevo.');
  }
  if (!response.ok) {
    let message = `La solicitud falló (${response.status})`;
    try {
      const body = await response.json();
      if (body.message) {
        message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
      }
    } catch {
      // keep default message
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});

export type TournamentListView = 'recent' | 'popular' | 'following';

export type ReportTarget = 'TOURNAMENT' | 'CLUB' | 'USER';
export type ReportReason =
  'OFFENSIVE' | 'HARASSMENT' | 'SEXUAL' | 'IMPERSONATION' | 'SPAM' | 'OTHER';

export interface BlockedUser {
  id: string;
  name: string;
  avatarUrl: string | null;
}

/** What disappears with the account */
export interface DeletionPreview {
  needsPassword: boolean;
  tournaments: { id: string; name: string }[];
  clubs: { id: string; name: string }[];
}

export type AddPlayerResult =
  { status: 'ADDED'; player: Player } | { status: 'PENDING'; request: PlayerRequest };

export const api = {
  auth: {
    register: (data: { email: string; name: string; password: string; acceptTerms: boolean }) =>
      request<Session>('/auth/register', json('POST', data)),
    login: (data: { email: string; password: string }) =>
      request<Session>('/auth/login', json('POST', data)),
    google: (idToken: string) => request<Session>('/auth/google', json('POST', { idToken })),
    facebook: (accessToken: string) =>
      request<Session>('/auth/facebook', json('POST', { accessToken })),
    me: () => request<User & { memberships: ViewerMembership[] }>('/auth/me'),
    setAvatar: (form: FormData) =>
      request<User>('/auth/me/avatar', { method: 'PUT', body: form }),
    sendCode: () =>
      request<{ sent: boolean; alreadyVerified: boolean }>('/auth/email/send', json('POST')),
    verifyEmail: (code: string) => request<User>('/auth/email/verify', json('POST', { code })),
  },
  account: {
    deletionPreview: () => request<DeletionPreview>('/account/deletion'),
    remove: (password?: string) => request<void>('/account', json('DELETE', { password })),
  },
  moderation: {
    report: (data: {
      targetType: ReportTarget;
      targetId: string;
      reason: ReportReason;
      details?: string;
    }) => request<void>('/reports', json('POST', data)),
    blocked: () => request<BlockedUser[]>('/blocks'),
    block: (userId: string) => request<void>(`/blocks/${userId}`, { method: 'PUT' }),
    unblock: (userId: string) => request<void>(`/blocks/${userId}`, { method: 'DELETE' }),
  },
  tournaments: {
    list: (view: TournamentListView = 'recent') =>
      request<Tournament[]>(
        view === 'popular'
          ? '/tournaments?sort=popular'
          : view === 'following'
            ? '/tournaments?following=true'
            : '/tournaments',
      ),
    get: (id: string) => request<Tournament>(`/tournaments/${id}`),
    create: (data: { name: string; format?: TournamentFormat }) =>
      request<Tournament>('/tournaments', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    uploadRules: (id: string, form: FormData) =>
      request<Tournament>(`/tournaments/${id}/rules`, {
        method: 'POST',
        body: form,
      }),
    uploadImage: (id: string, form: FormData) =>
      request<Tournament>(`/tournaments/${id}/image`, { method: 'PUT', body: form }),
    rulesUrl: (id: string) => `${API_URL}/tournaments/${id}/rules`,
    setLike: (id: string, liked: boolean) =>
      request<Tournament>(`/tournaments/${id}/like`, { method: liked ? 'PUT' : 'DELETE' }),
    setFollow: (id: string, followed: boolean) =>
      request<Tournament>(`/tournaments/${id}/follow`, {
        method: followed ? 'PUT' : 'DELETE',
      }),
  },
  members: {
    list: (tournamentId: string) => request<Membership[]>(`/tournaments/${tournamentId}/members`),
    join: (tournamentId: string, data: { role: Exclude<Role, 'ADMIN'>; teamId?: string }) =>
      request<Membership>(`/tournaments/${tournamentId}/join`, json('POST', data)),
    invite: (
      tournamentId: string,
      data: { email: string; role: Role; teamId?: string; playerId?: string },
    ) => request<Membership>(`/tournaments/${tournamentId}/members`, json('POST', data)),
    approve: (id: string, data: { playerId?: string } = {}) =>
      request<Membership>(`/memberships/${id}/approve`, json('PATCH', data)),
    remove: (id: string) => request<void>(`/memberships/${id}`, { method: 'DELETE' }),
  },
  playerRequests: {
    list: (tournamentId: string) =>
      request<PlayerRequest[]>(`/tournaments/${tournamentId}/player-requests`),
    review: (id: string, decision: 'APPROVED' | 'REJECTED') =>
      request<unknown>(`/player-requests/${id}`, json('PATCH', { decision })),
  },
  teams: {
    list: (tournamentId: string) => request<Team[]>(`/tournaments/${tournamentId}/teams`),
    /** Tournament admins get the team at once; club admins get a pending request */
    enter: (tournamentId: string, clubId: string) =>
      request<{ team: Team | null; request: EntryRequest | null }>(
        `/tournaments/${tournamentId}/teams`,
        json('POST', { clubId }),
      ),
  },
  entryRequests: {
    list: (tournamentId: string) =>
      request<EntryRequest[]>(`/tournaments/${tournamentId}/entry-requests`),
    approve: (id: string) => request<Team>(`/entry-requests/${id}/approve`, json('PATCH')),
    dismiss: (id: string) => request<void>(`/entry-requests/${id}`, { method: 'DELETE' }),
  },
  clubs: {
    mine: () => request<ClubSummary[]>('/clubs?mine=true'),
    search: (q: string) => request<ClubSummary[]>(`/clubs?q=${encodeURIComponent(q)}`),
    get: (id: string) => request<Club>(`/clubs/${id}`),
    history: (id: string) => request<ClubHistoryEntry[]>(`/clubs/${id}/history`),
    create: (name: string) => request<Club>('/clubs', json('POST', { name })),
    rename: (id: string, name: string) => request<Club>(`/clubs/${id}`, json('PATCH', { name })),
    uploadCrest: (id: string, form: FormData) =>
      request<Club>(`/clubs/${id}/crest`, { method: 'PUT', body: form }),
    remove: (id: string) => request<void>(`/clubs/${id}`, { method: 'DELETE' }),
    addMember: (id: string, data: { email: string; role: AssignableClubRole }) =>
      request<Club>(`/clubs/${id}/members`, json('POST', data)),
    removeMember: (memberId: string) =>
      request<Club>(`/club-members/${memberId}`, { method: 'DELETE' }),
    addPlayer: (id: string, data: { name: string; number?: number; position?: string }) =>
      request<Club>(`/clubs/${id}/players`, json('POST', data)),
    removePlayer: (playerId: string) =>
      request<Club>(`/club-players/${playerId}`, { method: 'DELETE' }),
  },
  players: {
    create: (teamId: string, data: { name: string; number?: number; position?: string }) =>
      request<AddPlayerResult>(`/teams/${teamId}/players`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: { name?: string; number?: number; position?: string }) =>
      request<Player>(`/players/${id}`, json('PATCH', data)),
  },
  fixture: {
    generate: (tournamentId: string) =>
      request<Match[]>(`/tournaments/${tournamentId}/fixture`, { method: 'POST' }),
    matches: (tournamentId: string) => request<Match[]>(`/tournaments/${tournamentId}/matches`),
  },
  matches: {
    recordResult: (
      matchId: string,
      data: {
        homeScore: number;
        awayScore: number;
        goals?: { playerId: string; minute?: number }[];
        cards?: { playerId: string; type: CardType; minute?: number }[];
        observations?: string;
      },
    ) =>
      request<Match>(`/matches/${matchId}/result`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    assignReferee: (matchId: string, refereeId: string | null) =>
      request<Match>(`/matches/${matchId}/referee`, json('PATCH', { refereeId })),
  },
  standings: {
    table: (tournamentId: string) =>
      request<StandingsRow[]>(`/tournaments/${tournamentId}/standings`),
    topScorers: (tournamentId: string) =>
      request<TopScorer[]>(`/tournaments/${tournamentId}/top-scorers`),
  },
};
