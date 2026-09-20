
export interface AccountUser {
  displayName?: string | null;
  email: string;
}


export interface AccountLabel {
  name: string;
  
  email: string;
}


export function accountLabel(user: AccountUser | null | undefined): AccountLabel {
  const email = user?.email ?? '';
  const name = user?.displayName ?? email;
  return { name, email: name === email ? '' : email };
}
