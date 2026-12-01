import PropTypes from 'prop-types';

import {useCallback, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Send} from 'lucide-react';

import {createBookingAction} from '../../actions/bookingActions';
import AppButton from '../../components/AppButton/AppButton';
import FormField from '../../components/FormField/FormField';
import ImageUploader from '../../components/ImageUploader/ImageUploader';
import {TIME_SLOTS} from '../../constants/bookingStatus';
import {CITIES} from '../../constants/workerOptions';
import {daysFromTodayIso, todayIso} from '../../utils/format';
import {resizeImage} from '../../utils/image';
import {hasErrors, validateBooking} from '../../utils/validators';

import css from './WorkerDetailsPage.module.less';

/**
 *
 * Usage of BookingForm
 * <BookingForm worker={worker} />
 *
 * Customer fills: what work, when, where, and (optional) photos of the problem.
 * Photos are shrunk in the browser and sent together with the request.
 *
 */

const CITY_OPTIONS = CITIES.map((city) => ({value: city, label: city}));
const MAX_PHOTOS = 3;

let photoCounter = 0;

const BookingForm = ({worker}) => {
	const dispatch = useDispatch();
	const submitting = useSelector((state) => state.bookings.submitting);
	const problem = useSelector((state) => state.ui.problem);
	// If the customer picked a job on the house drawing for this trade, start with it
	const matchingCategory = problem && worker.categories.find((category) => category.slug === problem.categorySlug);
	const [errors, setErrors] = useState({});
	const [photos, setPhotos] = useState([]);
	const [processing, setProcessing] = useState(false);
	const [form, setForm] = useState({
		categoryId: matchingCategory?.id || worker.categories[0]?.id || '',
		description: matchingCategory ? `${problem.text}. ` : '',
		scheduledDate: daysFromTodayIso(1),
		timeSlot: 'morning',
		addressLine: '',
		area: '',
		city: worker.city,
		pincode: ''
	});

	const changeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setForm((previous) => ({...previous, [name]: value}));
		setErrors((previous) => ({...previous, [name]: undefined}));
	}, []);

	const addPhotosHandler = useCallback(async (files) => {
		setProcessing(true);
		try {
			const urls = await Promise.all(files.map((file) => resizeImage(file)));
			setPhotos((previous) => [...previous, ...urls.map((url) => {
				photoCounter += 1;
				return {id: `local-${photoCounter}`, url};
			})].slice(0, MAX_PHOTOS));
		} catch (error) {
			setErrors((previous) => ({...previous, photos: error.message}));
		}
		setProcessing(false);
	}, []);

	const removePhotoHandler = useCallback((photoId) => {
		setPhotos((previous) => previous.filter((photo) => photo.id !== photoId));
	}, []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		const validationErrors = validateBooking(form);
		if (hasErrors(validationErrors)) {
			setErrors(validationErrors);
			return;
		}

		await dispatch(createBookingAction({
			workerId: worker.id,
			categoryId: form.categoryId,
			description: form.description,
			scheduledDate: form.scheduledDate,
			timeSlot: form.timeSlot,
			address: {line: form.addressLine.trim(), area: form.area.trim(), city: form.city, pincode: form.pincode.trim()},
			photos: photos.map((photo) => ({url: photo.url}))
		}));
	}, [dispatch, form, photos, worker.id]);

	const categoryOptions = worker.categories.map((category) => ({value: category.id, label: category.name}));

	return (
		<form data-testid={'bookingForm'} className={css.bookingForm} onSubmit={submitHandler} noValidate>
			{categoryOptions.length > 1 ? <FormField label="Type of work" name="categoryId" type="select" value={form.categoryId} onChange={changeHandler} options={categoryOptions} /> : null}
			<FormField label="What do you need done?" name="description" type="textarea" value={form.description} onChange={changeHandler} error={errors.description} maxLength={300} placeholder="e.g. Two fans not working, need wiring check" />

			<div className={css.formRow}>
				<FormField label="Date" name="scheduledDate" type="date" min={todayIso()} value={form.scheduledDate} onChange={changeHandler} error={errors.scheduledDate} />
				<FormField label="Time" name="timeSlot" type="select" value={form.timeSlot} onChange={changeHandler} options={TIME_SLOTS} error={errors.timeSlot} />
			</div>

			<ImageUploader
				label="Photos of the problem (optional)"
				images={photos}
				max={MAX_PHOTOS}
				busy={processing}
				onAddFiles={addPhotosHandler}
				onRemove={removePhotoHandler}
				hint="A photo helps the worker bring the right tools."
			/>
			{errors.photos ? <p className={css.photoError}>{errors.photos}</p> : null}

			<FormField label="Address" name="addressLine" value={form.addressLine} onChange={changeHandler} error={errors.addressLine} placeholder="House no, street" />
			<FormField label="Area / Landmark" name="area" value={form.area} onChange={changeHandler} placeholder="Optional" />

			<div className={css.formRow}>
				<FormField label="City" name="city" type="select" value={form.city} onChange={changeHandler} options={CITY_OPTIONS} error={errors.city} />
				<FormField label="Pincode" name="pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={changeHandler} error={errors.pincode} placeholder="560038" />
			</div>

			<AppButton type="submit" size="large" fullWidth loading={submitting} disabled={processing} icon={<Send size={18} />}>Send booking request</AppButton>
			<p className={css.formNote}>No payment now. You pay the worker after the job is done.</p>
		</form>
	);
};

BookingForm.propTypes = {
	worker: PropTypes.shape({
		categories: PropTypes.array.isRequired,
		city: PropTypes.string,
		id: PropTypes.string.isRequired
	}).isRequired
};

export default BookingForm;
