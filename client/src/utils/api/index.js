/**
 *
 * API entry point.
 * Actions import ONLY from here: import api from '../utils/api';
 *
 * Two versions of every function, with the same names, inputs and results:
 *   ./mock  -> fake server that saves to localStorage (default, no setup)
 *   ./http  -> the real Java server in /server
 *
 * Switch with VITE_USE_MOCK in client/.env (see .env.example).
 *
 */

import {USE_MOCK_API} from '../../constants/config';

import * as accountHttp from './http/accountHttp';
import * as adminHttp from './http/adminHttp';
import * as authHttp from './http/authHttp';
import * as bookingHttp from './http/bookingHttp';
import * as categoryHttp from './http/categoryHttp';
import * as workerHttp from './http/workerHttp';
import * as accountMock from './mock/accountMock';
import * as adminMock from './mock/adminMock';
import * as authMock from './mock/authMock';
import * as bookingMock from './mock/bookingMock';
import * as categoryMock from './mock/categoryMock';
import * as notificationMock from './mock/notificationMock';
import * as paymentMock from './mock/paymentMock';
import * as workerMock from './mock/workerMock';

export {resetDb as resetMockData} from './mock/mockDb';

const mockApi = {
	...accountMock,
	...authMock,
	...adminMock,
	...bookingMock,
	...categoryMock,
	...notificationMock,
	...paymentMock,
	...workerMock
};

const httpApi = {
	...accountHttp,
	...authHttp,
	...adminHttp,
	...bookingHttp,
	...categoryHttp,
	...workerHttp
};

const api = USE_MOCK_API ? mockApi : httpApi;

export default api;
