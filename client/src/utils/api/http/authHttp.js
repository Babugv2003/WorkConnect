import {request} from './httpClient';

/**
 *
 * Auth API (Java server)
 * Same function names and results as mock/authMock.js
 *
 */

export const login = ({phone, password}) => request('POST', '/auth/login', {body: {phone, password}});

export const register = ({name, phone, password, role}) => request('POST', '/auth/register', {body: {name, phone, password, role}});
