import {useCallback, useEffect, useMemo, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';

import {addPortfolioPhotosAction, fetchMyProfileAction, removePortfolioPhotoAction, updateMyProfileAction} from '../../actions/workerActions';
import AppButton from '../../components/AppButton/AppButton';
import AvatarUploader from '../../components/AvatarUploader/AvatarUploader';
import ChipSelect from '../../components/ChipSelect/ChipSelect';
import FormField from '../../components/FormField/FormField';
import ImageUploader from '../../components/ImageUploader/ImageUploader';
import Lightbox from '../../components/Lightbox/Lightbox';
import Loader from '../../components/Loader/Loader';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import WorkerCard from '../../components/WorkerCard/WorkerCard';
import {getPhotoUrl, getTradePhoto} from '../../constants/photos';
import {ROUTES} from '../../constants/routes';
import {CITIES, LANGUAGES, PRICE_TYPES, WEEK_DAYS} from '../../constants/workerOptions';
import {getProfileStrength} from '../../utils/profileStrength';
import {hasErrors, validateWorkerProfile} from '../../utils/validators';
import CategoryIcon from '../../components/CategoryIcon/CategoryIcon';

import css from './WorkerProfilePage.module.less';

/**
 *
 * WorkerProfilePage
 * Worker edits their details, profile photo and past work photos.
 * Top: profile strength (what is still missing).
 * Right: a live preview of the card customers see in search.
 *
 */

const CITY_OPTIONS = CITIES.map((city) => ({value: city, label: city}));
const LANGUAGE_OPTIONS = LANGUAGES.map((language) => ({value: language, label: language}));
const RADIUS_OPTIONS = [5, 10, 15, 25, 50].map((km) => ({value: String(km), label: `${km} km`}));

// Profile from the store -> values the form can edit (numbers become strings for inputs)
const toFormValues = (profile) => ({
	categoryIds: profile.categoryIds,
	experienceYears: String(profile.experienceYears),
	city: profile.city,
	area: profile.area,
	pincode: profile.pincode,
	serviceRadiusKm: String(profile.serviceRadiusKm),
	priceType: profile.priceType,
	priceAmount: profile.priceAmount ? String(profile.priceAmount) : '',
	languages: profile.languages,
	workingDays: profile.workingDays,
	description: profile.description
});

const WorkerProfilePage = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const user = useSelector((state) => state.auth.user);
	const categories = useSelector((state) => state.categories.list);
	const profile = useSelector((state) => state.workers.myProfile);
	const [form, setForm] = useState(null);
	const [errors, setErrors] = useState({});
	const [saving, setSaving] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [photoCaption, setPhotoCaption] = useState('');
	const [viewerIndex, setViewerIndex] = useState(null);

	useEffect(() => {
		dispatch(fetchMyProfileAction());
	}, [dispatch]);

	// Fill the form once the profile arrives
	useEffect(() => {
		if (profile && !form) {
			setForm(toFormValues(profile));
		}
	}, [form, profile]);

	const categoryOptions = useMemo(() => categories.map((category) => ({value: category.id, label: category.name, icon: <CategoryIcon slug={category.slug} size={16} />})), [categories]);

	const changeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setForm((previous) => ({...previous, [name]: value}));
		setErrors((previous) => ({...previous, [name]: undefined}));
	}, []);

	// ChipSelect gives us the new array directly, so we need one handler per field
	const categoriesHandler = useCallback((categoryIds) => {
		setForm((previous) => ({...previous, categoryIds}));
		setErrors((previous) => ({...previous, categoryIds: undefined}));
	}, []);
	const languagesHandler = useCallback((languages) => setForm((previous) => ({...previous, languages})), []);
	const workingDaysHandler = useCallback((workingDays) => setForm((previous) => ({...previous, workingDays})), []);

	const addPhotosHandler = useCallback(async (files) => {
		setUploading(true);
		await dispatch(addPortfolioPhotosAction(files, photoCaption));
		setUploading(false);
		setPhotoCaption('');
	}, [dispatch, photoCaption]);

	const removePhotoHandler = useCallback((photoId) => {
		dispatch(removePortfolioPhotoAction(photoId));
	}, [dispatch]);

	const captionHandler = useCallback((event) => setPhotoCaption(event.target.value), []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		const validationErrors = validateWorkerProfile(form);
		if (hasErrors(validationErrors)) {
			setErrors(validationErrors);
			window.scrollTo({top: 0, behavior: 'smooth'});
			return;
		}
		setSaving(true);
		const saved = await dispatch(updateMyProfileAction(form));
		setSaving(false);
		if (saved) {
			navigate(ROUTES.WORKER_DASHBOARD);
		}
	}, [dispatch, form, navigate]);

	if (!profile || !form) {
		return <Loader text="Loading your profile..." />;
	}

	// Past work: uploaded photos have a url, demo ones use stock photos of the trade
	const tradePhoto = getTradePhoto(categories.find((category) => category.id === profile.categoryIds[0])?.slug);
	const stockIds = tradePhoto ? [tradePhoto.cover, ...tradePhoto.gallery] : [];
	const portfolioImages = profile.portfolio.map((item, index) => ({
		id: item.id,
		caption: item.title,
		url: item.url || (stockIds.length ? getPhotoUrl(stockIds[index % stockIds.length], 400) : '')
	}));
	const viewerImages = portfolioImages.map((image) => ({src: image.url, caption: image.caption}));

	const strength = getProfileStrength({...profile, ...form, avatarUrl: user.avatarUrl, portfolio: profile.portfolio});

	// The same shape WorkerCard expects, built from what is typed right now
	const preview = {
		...profile,
		...form,
		name: user.name,
		avatarUrl: user.avatarUrl,
		area: form.area || 'Your area',
		city: form.city || 'City',
		experienceYears: Number(form.experienceYears) || 0,
		priceAmount: Number(form.priceAmount) || 0,
		categories: categories.filter((category) => form.categoryIds.includes(category.id))
	};

	return (
		<div data-testid={'workerProfilePage'} className={`container ${css.page}`}>
			<div className={css.head}>
				<div>
					<h1 className={css.title}>My work profile</h1>
					<p className={css.subtitle}>A complete profile gets up to 3× more bookings.</p>
				</div>
				<StatusBadge status={profile.verificationStatus} />
			</div>

			<div className={css.strength}>
				<div className={css.strengthHead}>
					<strong>Profile strength: {strength.percent}%</strong>
					<span>{strength.percent === 100 ? 'Great! Your profile is complete.' : 'Complete profiles get more bookings.'}</span>
				</div>
				<div className={`${css.meter} ${strength.percent === 100 ? css.meterDone : ''}`} role="progressbar" aria-valuenow={strength.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile strength">
					<span style={{width: `${strength.percent}%`}} />
				</div>
				{strength.missing.length > 0 ? (
					<ul className={css.missing}>
						{strength.missing.map((item) => <li key={item.key}><a href={`#${item.anchor}`}>{item.label}</a></li>)}
					</ul>
				) : null}
			</div>

			<div className={css.layout}>
				<div className={css.mainColumn}>
				<div className={css.form}>
					<section id="section-photo" className={css.section}>
						<h2><span>1</span> Your photo</h2>
						<AvatarUploader />
					</section>

					<section id="section-portfolio" className={css.section}>
						<h2><span>2</span> Photos of your work</h2>
						<FormField label="What do the next photos show? (optional)" name="photoCaption" value={photoCaption} onChange={captionHandler} maxLength={60} placeholder="e.g. Kitchen wiring in Indiranagar" />
						<ImageUploader
							label="Past work"
							images={portfolioImages}
							max={12}
							busy={uploading}
							onAddFiles={addPhotosHandler}
							onRemove={removePhotoHandler}
							onOpen={setViewerIndex}
							hint="Clear, bright photos of finished jobs. Customers trust what they can see."
						/>
					</section>
				</div>

				<form className={css.form} onSubmit={submitHandler} noValidate>
					<section id="section-work" className={css.section}>
						<h2><span>3</span> Your work</h2>
						<ChipSelect label="What work do you do?" options={categoryOptions} selected={form.categoryIds} onChange={categoriesHandler} error={errors.categoryIds} />
						<FormField label="Years of experience" name="experienceYears" type="number" min="0" max="60" value={form.experienceYears} onChange={changeHandler} error={errors.experienceYears} />
					</section>

					<section id="section-location" className={css.section}>
						<h2><span>4</span> Where you work</h2>
						<div className={css.row}>
							<FormField label="City" name="city" type="select" placeholder="Select city" options={CITY_OPTIONS} value={form.city} onChange={changeHandler} error={errors.city} />
							<FormField label="Area" name="area" value={form.area} onChange={changeHandler} placeholder="e.g. Indiranagar" />
						</div>
						<div className={css.row}>
							<FormField label="Pincode" name="pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={changeHandler} error={errors.pincode} />
							<FormField label="I can travel up to" name="serviceRadiusKm" type="select" options={RADIUS_OPTIONS} value={form.serviceRadiusKm} onChange={changeHandler} />
						</div>
						<ChipSelect label="Working days" options={WEEK_DAYS} selected={form.workingDays} onChange={workingDaysHandler} />
					</section>

					<section id="section-price" className={css.section}>
						<h2><span>5</span> Your price</h2>
						<div className={css.row}>
							<FormField label="Charge type" name="priceType" type="select" options={PRICE_TYPES} value={form.priceType} onChange={changeHandler} />
							<FormField label="Price (₹)" name="priceAmount" type="number" min="1" value={form.priceAmount} onChange={changeHandler} error={errors.priceAmount} placeholder="e.g. 800" />
						</div>
					</section>

					<section id="section-about" className={css.section}>
						<h2><span>6</span> About you</h2>
						<ChipSelect label="Languages you speak" options={LANGUAGE_OPTIONS} selected={form.languages} onChange={languagesHandler} />
						<FormField label="Describe your work" name="description" type="textarea" maxLength={400} value={form.description} onChange={changeHandler} error={errors.description} placeholder="What jobs do you do? Do you bring your own tools?" />
					</section>

					<div className={css.saveBar}>
						<AppButton type="submit" size="large" loading={saving} >Save profile</AppButton>
					</div>
				</form>
				</div>

				<aside className={css.previewSide}>
					<p className={css.previewLabel}>How customers see you</p>
					<div className={css.preview} aria-hidden="true">
						<WorkerCard worker={preview} />
					</div>
				</aside>
			</div>

			<Lightbox images={viewerImages} index={viewerIndex} onChange={setViewerIndex} />
		</div>
	);
};

export default WorkerProfilePage;
