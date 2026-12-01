import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Provider} from 'react-redux';
import {BrowserRouter} from 'react-router-dom';

import App from './App/App';
import {store} from './store';

import './App/global.less';

/**
 *
 * Entry point
 * Provider     -> gives every component access to the Redux store
 * BrowserRouter -> enables page navigation without reloading
 *
 */

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<Provider store={store}>
			<BrowserRouter>
				<App />
			</BrowserRouter>
		</Provider>
	</StrictMode>
);
