import { ApiError } from '@/lib/api';
import { STR } from '@/ui/strings';


export function studyErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return STR.studies.form.serverError;
  switch (error.code) {
    case 'invalid_pgn':
      return STR.studies.form.pgnInvalid;
    case 'multiple_games':
      return STR.studies.form.pgnMultiple;
    case 'empty_pgn':
      return STR.studies.form.pgnEmpty;
    case 'invalid_emoji':
      return STR.studies.form.emojiError;
    case 'payload_too_large':
      return STR.studies.form.pgnTooLarge;
    case 'version_conflict':
      return STR.studies.form.versionConflict;
    case 'forbidden':
      return STR.studies.errors.forbidden;
    case 'not_found':
      return STR.studies.errors.notFound;
    case 'network_error':
      return STR.studies.errors.network;
    default:
      return STR.studies.form.serverError;
  }
}


export function joinErrorKind(error: unknown): 'invalid' | 'revoked' | 'expired' | 'unknown' {
  if (!(error instanceof ApiError)) return 'unknown';
  if (error.status === 410 || error.code === 'link_expired') return 'expired';
  if (error.status === 403 || error.code === 'access_revoked') return 'revoked';
  if (error.status === 404 || error.code === 'not_found') return 'invalid';
  return 'unknown';
}
