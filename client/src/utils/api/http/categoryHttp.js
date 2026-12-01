import {request} from './httpClient';

/**
 *
 * Category API (Java server)
 *
 */

export const getCategories = () => request('GET', '/categories');

export const addCategory = ({name, icon}) => request('POST', '/categories', {body: {name, icon}});

export const deleteCategory = (categoryId) => request('DELETE', `/categories/${categoryId}`);
