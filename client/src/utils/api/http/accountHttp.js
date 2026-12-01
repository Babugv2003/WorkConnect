import {request} from './httpClient';

/**
 *
 * Account API (Java server)
 *
 */

export const updateMyAccount = ({name, email}) => request('PATCH', '/account', {body: {name, email}});

export const uploadMyAvatar = (dataUrl) => request('PUT', '/account/avatar', {body: {url: dataUrl}});

export const removeMyAvatar = () => request('DELETE', '/account/avatar');

export const changePassword = ({currentPassword, newPassword}) => request('PATCH', '/account/password', {body: {currentPassword, newPassword}});

export const getSavedWorkers = () => request('GET', '/account/saved-workers');

export const toggleSavedWorker = (workerId) => request('POST', `/account/saved-workers/${workerId}/toggle`);
