import PropTypes from 'prop-types';

import {useCallback, useState} from 'react';
import {useDispatch} from 'react-redux';
import {CircleCheck} from 'lucide-react';

import {verifyWorkerAction} from '../../actions/adminActions';
import AppButton from '../../components/AppButton/AppButton';
import Avatar from '../../components/Avatar/Avatar';
import EmptyState from '../../components/EmptyState/EmptyState';
import ReasonModal from '../../components/ReasonModal/ReasonModal';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Tabs from '../../components/Tabs/Tabs';
import {getWorkerDetailsPath} from '../../constants/routes';
import {VERIFICATION_STATUS} from '../../constants/workerOptions';
import {formatPrice} from '../../utils/format';

import css from './AdminPage.module.less';

/**
 *
 * Usage of AdminWorkersTab
 * <AdminWorkersTab workers={workers} />
 *
 * Admin approves or rejects worker profiles. Approved workers appear in search.
 *
 */

const WorkerRow = ({worker, onApprove, onReject}) => {
	const approveHandler = useCallback(() => onApprove(worker), [onApprove, worker]);
	const rejectHandler = useCallback(() => onReject(worker), [onReject, worker]);
	const isEmpty = worker.categoryIds.length === 0;

	return (
		<li className={css.workerRow}>
			<Avatar name={worker.name} src={worker.avatarUrl} size={48} />
			<div className={css.workerInfo}>
				<strong>{worker.name}</strong>
				<span>{isEmpty ? 'Profile not filled yet' : `${worker.categories.map((item) => item.name).join(', ')} in ${worker.area}, ${worker.city}`}</span>
				{!isEmpty ? <span>{worker.experienceYears} years experience, {formatPrice(worker.priceAmount, worker.priceType)}</span> : null}
				{worker.rejectionReason ? <span className={css.rejectReason}>Reason: {worker.rejectionReason}</span> : null}
			</div>
			<StatusBadge status={worker.verificationStatus} />
			<div className={css.rowActions}>
				{worker.verificationStatus === VERIFICATION_STATUS.APPROVED ? <AppButton to={getWorkerDetailsPath(worker.id)} variant="secondary" size="small">View</AppButton> : null}
				{worker.verificationStatus !== VERIFICATION_STATUS.REJECTED ? <AppButton variant="danger" size="small" onClick={rejectHandler}>Reject</AppButton> : null}
				{worker.verificationStatus !== VERIFICATION_STATUS.APPROVED ? <AppButton variant="success" size="small" onClick={approveHandler} disabled={isEmpty}>Approve</AppButton> : null}
			</div>
		</li>
	);
};

WorkerRow.propTypes = {
	onApprove: PropTypes.func.isRequired,
	onReject: PropTypes.func.isRequired,
	worker: PropTypes.object.isRequired
};

const AdminWorkersTab = ({workers}) => {
	const dispatch = useDispatch();
	const [filter, setFilter] = useState(VERIFICATION_STATUS.PENDING);
	const [workerToReject, setWorkerToReject] = useState(null);

	const countBy = (status) => workers.filter((worker) => worker.verificationStatus === status).length;
	const filterTabs = [
		{value: VERIFICATION_STATUS.PENDING, label: 'Waiting', count: countBy(VERIFICATION_STATUS.PENDING)},
		{value: VERIFICATION_STATUS.APPROVED, label: 'Approved', count: countBy(VERIFICATION_STATUS.APPROVED)},
		{value: VERIFICATION_STATUS.REJECTED, label: 'Rejected', count: countBy(VERIFICATION_STATUS.REJECTED)}
	];
	const visibleWorkers = workers.filter((worker) => worker.verificationStatus === filter);

	const approveHandler = useCallback((worker) => {
		dispatch(verifyWorkerAction(worker.id, true));
	}, [dispatch]);

	const closeRejectHandler = useCallback(() => setWorkerToReject(null), []);

	const confirmRejectHandler = useCallback(async (reason) => {
		await dispatch(verifyWorkerAction(workerToReject.id, false, reason));
		setWorkerToReject(null);
	}, [dispatch, workerToReject]);

	return (
		<div data-testid={'adminWorkersTab'} className={css.tabBody}>
			<Tabs tabs={filterTabs} active={filter} onChange={setFilter} />
			{visibleWorkers.length === 0 ? (
				<EmptyState icon={<CircleCheck />} title="All clear" message="No workers in this list." />
			) : (
				<ul className={css.workerList}>
					{visibleWorkers.map((worker) => <WorkerRow key={worker.id} worker={worker} onApprove={approveHandler} onReject={setWorkerToReject} />)}
				</ul>
			)}
			<ReasonModal open={Boolean(workerToReject)} title={`Reject ${workerToReject?.name || ''}`} label="What should the worker fix?" confirmText="Reject" onConfirm={confirmRejectHandler} onClose={closeRejectHandler} />
		</div>
	);
};

AdminWorkersTab.propTypes = {
	workers: PropTypes.array.isRequired
};

export default AdminWorkersTab;
