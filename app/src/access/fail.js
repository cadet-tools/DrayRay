// Servera kļūda vārdos; lieto programmas licences lapas un ADMIN lapa.
import { setStatus } from '../ui.js';

const KNOWN = ['signIn', 'offline', 'code', 'wait', 'forbidden', 'term', 'terms', 'email', 'reason', 'trialValue', 'adminMoved', 'session'];
export const fail = (status, error) => setStatus(status, `lic.err.${KNOWN.includes(error.code) ? error.code : 'server'}`, 'bad');
