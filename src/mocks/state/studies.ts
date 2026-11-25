import type {
  EmojiListResponse,
  StudyDetail,
  StudyJoinResult,
  StudyListItem,
  StudyMemberItem,
  StudyMembersResponse,
  StudyNode,
  StudyPage,
  StudyPermissions,
  StudyRemovedMemberItem,
  StudyRemovedMembersResponse,
  StudyShare,
  StudyShareResponse,
  StudyTree,
  StudyUpdateInput,
} from '@/api/studies';
import { play } from '@/features/board/utils/chess-utils';
import { ApiError } from '@/lib/api';
import { parsePgn, type PgnMove } from '@/lib/pgn';
import {
  STUDY_DEFAULT_EMOJI,
  STUDY_DESCRIPTION_MAX,
  STUDY_EMOJIS,
  STUDY_INVITE_HOURS,
  STUDY_PGN_MAX_BYTES,
  STUDY_TITLE_MAX,
  STUDY_TITLE_MIN,
  isStudyEmoji,
} from '@/features/studies/constants';
import { SEED_USERS } from '@/mocks/data/users';



interface MockStudy {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  pgn: string;
  tree: StudyTree;
  startFen: string;
  emoji: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  shareToken: string | null;
  shareCreatedAt: string | null;
  shareExpiresAt: string | null;
  shareRevokedAt: string | null;
}

interface MockMember {
  studyId: string;
  userId: string;
  role: 'viewer';
  joinedAt: string;
  removedAt: string | null;
}

const studies = new Map<string, MockStudy>();
const members = new Map<string, MockMember>();

const ALL_PERMISSIONS: StudyPermissions = {
  canEdit: true,
  canDelete: true,
  canExport: true,
  canShare: true,
  canManageMembers: true,
};

const VIEWER_PERMISSIONS: StudyPermissions = {
  canEdit: false,
  canDelete: false,
  canExport: true,
  canShare: false,
  canManageMembers: false,
};


export function resetStudiesState(): void {
  studies.clear();
  members.clear();
}

function now(): string {
  return new Date().toISOString();
}

function memberKey(studyId: string, userId: string): string {
  return `${studyId}:${userId}`;
}

function fail(status: number, code: string, message: string): never {
  throw new ApiError(message, status, code);
}

function userNameOf(userId: string): string {
  const user = SEED_USERS.find((candidate) => candidate.id === userId);
  return user?.displayName ?? user?.email ?? 'Игрок';
}

function studyId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  for (;;) {
    let id = '';
    for (let index = 0; index < 8; index += 1) {
      id += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    if (!studies.has(id)) return id;
  }
}

function shareToken(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let token = '';
  for (let index = 0; index < 43; index += 1) {
    token += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return token;
}

function treeOf(pgn: string): { tree: StudyTree; startFen: string } {
  if (new TextEncoder().encode(pgn).length > STUDY_PGN_MAX_BYTES) {
    fail(413, 'payload_too_large', 'PGN is too large');
  }
  if (!pgn.trim()) fail(422, 'empty_pgn', 'PGN is empty');
  const parsed = parsePgn(pgn);
  if (!parsed.ok) fail(422, 'invalid_pgn', 'PGN is invalid');
  if (parsed.value.games > 1) fail(422, 'multiple_games', 'One PGN must contain one game');
  if (parsed.value.nodes.length === 0) fail(422, 'empty_pgn', 'PGN has no moves');
  if (countMoves(parsed.value.nodes) > 3000) {
    fail(422, 'limit_exceeded', 'PGN has too many moves');
  }
  return {
    startFen: parsed.value.startFen,
    tree: {
      root: {
        fen: parsed.value.startFen,
        children: levelOf(parsed.value.nodes, parsed.value.startFen),
      },
    },
  };
}


function afterFen(parentFen: string, uci: string): string {
  return play(parentFen, uci)?.fen ?? parentFen;
}

function countMoves(nodes: readonly PgnMove[]): number {
  let total = 0;
  for (const node of nodes) {
    total += 1 + countMoves(node.variations.flat());
  }
  return total;
}


function levelOf(nodes: readonly PgnMove[], parentFen: string): StudyNode[] {
  const head = nodes[0];
  if (!head) return [];
  const mainFen = afterFen(parentFen, head.uci);
  const main: StudyNode = {
    fen: mainFen,
    san: head.san,
    uci: head.uci,
    ...(head.comment ? { comment: head.comment } : {}),
    children: levelOf(nodes.slice(1), mainFen),
  };
  
  const alternatives = head.variations.flatMap((line) => levelOf(line, parentFen));
  return [main, ...alternatives];
}

function validateTitle(value: string): string {
  const title = value.trim();
  if (title.length < STUDY_TITLE_MIN || title.length > STUDY_TITLE_MAX || /[\n\0]/.test(title)) {
    fail(422, 'validation_error', 'Title is invalid');
  }
  return title;
}

function validateDescription(value: string): string {
  if (value.length > STUDY_DESCRIPTION_MAX) {
    fail(422, 'validation_error', 'Description is too long');
  }
  return value;
}

function validateEmoji(value: string): string {
  if (!isStudyEmoji(value)) fail(422, 'invalid_emoji', 'Unknown emoji');
  return value;
}

function shareOf(study: MockStudy): StudyShare {
  const active =
    study.shareToken !== null &&
    study.shareRevokedAt === null &&
    study.shareExpiresAt !== null &&
    Date.parse(study.shareExpiresAt) > Date.now();
  return {
    active,
    createdAt: study.shareCreatedAt,
    expiresAt: study.shareExpiresAt,
  };
}

function detailOf(study: MockStudy, userId: string): StudyDetail {
  const owner = study.ownerId === userId;
  const member = members.get(memberKey(study.id, userId));
  const activeMember = member && member.removedAt === null;
  if (!owner && !activeMember) fail(404, 'not_found', 'Study not found');
  return {
    id: study.id,
    title: study.title,
    description: study.description,
    emoji: study.emoji,
    startFen: study.startFen,
    tree: study.tree,
    owner: { name: userNameOf(study.ownerId) },
    role: owner ? 'owner' : 'viewer',
    membersCount: activeMembersOf(study.id).length,
    version: study.version,
    updatedAt: study.updatedAt,
    permissions: owner ? ALL_PERMISSIONS : VIEWER_PERMISSIONS,
    ...(owner ? { share: shareOf(study) } : {}),
  };
}

function cardOf(study: MockStudy, role: 'owner' | 'viewer'): StudyListItem {
  return {
    id: study.id,
    title: study.title,
    ...(study.description ? { description: study.description } : {}),
    emoji: study.emoji,
    updatedAt: study.updatedAt,
    role,
    owner: { name: userNameOf(study.ownerId) },
    ...(role === 'owner' ? { share: shareOf(study) } : {}),
  };
}

function activeMembersOf(studyIdValue: string): MockMember[] {
  return [...members.values()].filter(
    (member) => member.studyId === studyIdValue && member.removedAt === null,
  );
}

function findStudy(id: string): MockStudy {
  const study = studies.get(id);
  if (!study || study.deletedAt) fail(404, 'not_found', 'Study not found');
  return study;
}

function requireOwner(study: MockStudy, userId: string): void {
  if (study.ownerId !== userId) fail(403, 'forbidden', 'Owner only');
}

function checkVersion(study: MockStudy, ifMatch: string | null): void {
  const expected = `"${study.version}"`;
  if (ifMatch !== null && ifMatch !== expected) {
    fail(409, 'version_conflict', 'Study was updated');
  }
}

export function listStudies(
  userId: string,
  scope: 'owned' | 'shared',
  page: number,
  perPage: number,
): StudyPage {
  const all = [...studies.values()].filter((study) => !study.deletedAt);
  const visible =
    scope === 'owned'
      ? all.filter((study) => study.ownerId === userId)
      : all.filter((study) => {
          const member = members.get(memberKey(study.id, userId));
          return member !== undefined && member.removedAt === null;
        });
  visible.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const total = visible.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), pages);
  const start = (safePage - 1) * perPage;
  return {
    items: visible
      .slice(start, start + perPage)
      .map((study) => cardOf(study, study.ownerId === userId ? 'owner' : 'viewer')),
    page: safePage,
    perPage,
    total,
    pages,
  };
}

export function createStudy(
  ownerId: string,
  input: { title: string; description: string; pgn: string; emoji: string },
): StudyDetail {
  const parsed = treeOf(input.pgn);
  const timestamp = now();
  const study: MockStudy = {
    id: studyId(),
    ownerId,
    title: validateTitle(input.title),
    description: validateDescription(input.description),
    pgn: input.pgn,
    tree: parsed.tree,
    startFen: parsed.startFen,
    emoji: validateEmoji(input.emoji || STUDY_DEFAULT_EMOJI),
    version: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
    shareToken: null,
    shareCreatedAt: null,
    shareExpiresAt: null,
    shareRevokedAt: null,
  };
  studies.set(study.id, study);
  return detailOf(study, ownerId);
}

export function getStudy(userId: string, id: string): StudyDetail {
  return detailOf(findStudy(id), userId);
}

export function updateStudy(
  userId: string,
  id: string,
  input: StudyUpdateInput,
  ifMatch: string | null,
): StudyDetail {
  const study = findStudy(id);
  requireOwner(study, userId);
  checkVersion(study, ifMatch);
  if (input.title !== undefined) study.title = validateTitle(input.title);
  if (input.description !== undefined) study.description = validateDescription(input.description);
  if (input.emoji !== undefined) study.emoji = validateEmoji(input.emoji);
  study.version += 1;
  study.updatedAt = now();
  return detailOf(study, userId);
}

export function replaceStudyPgn(
  userId: string,
  id: string,
  pgn: string,
  ifMatch: string | null,
): StudyDetail {
  const study = findStudy(id);
  requireOwner(study, userId);
  checkVersion(study, ifMatch);
  const parsed = treeOf(pgn);
  study.pgn = pgn;
  study.tree = parsed.tree;
  study.startFen = parsed.startFen;
  study.version += 1;
  study.updatedAt = now();
  return detailOf(study, userId);
}

export function deleteStudy(userId: string, id: string): void {
  const study = findStudy(id);
  requireOwner(study, userId);
  study.deletedAt = now();
  study.shareToken = null;
  study.shareRevokedAt = now();
}

export function studyPgn(userId: string, id: string): string {
  const study = findStudy(id);
  detailOf(study, userId);
  return study.pgn;
}

export function createShare(userId: string, id: string, origin: string): StudyShareResponse {
  const study = findStudy(id);
  requireOwner(study, userId);
  const token = shareToken();
  const createdAt = now();
  const expiresAt = new Date(Date.now() + STUDY_INVITE_HOURS * 60 * 60 * 1000).toISOString();
  study.shareToken = token;
  study.shareCreatedAt = createdAt;
  study.shareExpiresAt = expiresAt;
  study.shareRevokedAt = null;
  study.version += 1;
  study.updatedAt = createdAt;
  return { url: `${origin}/s/${token}`, token, createdAt, expiresAt };
}

export function revokeShare(userId: string, id: string): void {
  const study = findStudy(id);
  requireOwner(study, userId);
  study.shareToken = null;
  study.shareRevokedAt = now();
  study.version += 1;
  study.updatedAt = now();
}

export function listMembers(userId: string, id: string): StudyMembersResponse {
  const study = findStudy(id);
  requireOwner(study, userId);
  const items: StudyMemberItem[] = activeMembersOf(id)
    .sort((a, b) => Date.parse(a.joinedAt) - Date.parse(b.joinedAt))
    .map((member) => ({
      id: member.userId,
      name: userNameOf(member.userId),
      avatarUrl: null,
      joinedAt: member.joinedAt,
    }));
  return { items, total: items.length };
}


export function listRemovedMembers(userId: string, id: string): StudyRemovedMembersResponse {
  const study = findStudy(id);
  requireOwner(study, userId);
  const items: StudyRemovedMemberItem[] = [...members.values()]
    .filter((member) => member.studyId === id && member.removedAt !== null)
    .sort((a, b) => Date.parse(b.removedAt ?? '') - Date.parse(a.removedAt ?? ''))
    .map((member) => ({
      id: member.userId,
      name: userNameOf(member.userId),
      avatarUrl: null,
      joinedAt: member.joinedAt,
      removedAt: member.removedAt as string,
    }));
  return { items, total: items.length };
}


export function restoreMember(userId: string, id: string, memberId: string): void {
  const study = findStudy(id);
  requireOwner(study, userId);
  const member = members.get(memberKey(id, memberId));
  if (!member || member.removedAt === null) fail(404, 'not_found', 'Member not found');
  member.removedAt = null;
  study.version += 1;
  study.updatedAt = now();
}

export function removeMember(userId: string, id: string, memberId: string): void {
  const study = findStudy(id);
  requireOwner(study, userId);
  const member = members.get(memberKey(id, memberId));
  if (!member || member.removedAt !== null) fail(404, 'not_found', 'Member not found');
  member.removedAt = now();
  study.version += 1;
  study.updatedAt = now();
}

export function joinStudy(userId: string, token: string): StudyJoinResult {
  const study = [...studies.values()].find(
    (candidate) => !candidate.deletedAt && candidate.shareToken === token,
  );
  if (!study || study.shareRevokedAt !== null) fail(404, 'not_found', 'Link is invalid');
  if (study.ownerId === userId) return { studyId: study.id, alreadyMember: true };
  const member = members.get(memberKey(study.id, userId));
  if (member && member.removedAt === null) {
    return { studyId: study.id, alreadyMember: true };
  }
  if (member && member.removedAt !== null) {
    fail(403, 'access_revoked', 'Access was revoked');
  }
  if (!study.shareExpiresAt || Date.parse(study.shareExpiresAt) <= Date.now()) {
    fail(410, 'link_expired', 'Link expired');
  }
  members.set(memberKey(study.id, userId), {
    studyId: study.id,
    userId,
    role: 'viewer',
    joinedAt: now(),
    removedAt: null,
  });
  study.updatedAt = now();
  return { studyId: study.id, joined: true };
}

export function studyEmojis(): EmojiListResponse {
  return { version: 1, items: [...STUDY_EMOJIS] };
}
