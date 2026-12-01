import PropTypes from 'prop-types';

import {useCallback, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Plus, Trash2} from 'lucide-react';

import {addCategoryAction, deleteCategoryAction} from '../../actions/categoryActions';
import AppButton from '../../components/AppButton/AppButton';
import FormField from '../../components/FormField/FormField';
import CategoryIcon from '../../components/CategoryIcon/CategoryIcon';

import css from './AdminPage.module.less';

/**
 *
 * Usage of AdminCategoriesTab
 * <AdminCategoriesTab />
 *
 * Admin adds new types of work (e.g. "Tiles Fitter") or removes unused ones.
 *
 */

const CategoryItem = ({category, onDelete}) => {
	const deleteHandler = useCallback(() => onDelete(category.id), [category.id, onDelete]);
	return (
		<li className={css.categoryItem} style={{background: category.color}}>
			<span className={css.categoryIcon}><CategoryIcon slug={category.slug} size={18} /></span>
			<strong>{category.name}</strong>
			<button type="button" className={css.deleteButton} onClick={deleteHandler} aria-label={`Delete ${category.name}`}><Trash2 size={15} aria-hidden="true" /></button>
		</li>
	);
};

CategoryItem.propTypes = {
	category: PropTypes.object.isRequired,
	onDelete: PropTypes.func.isRequired
};

const AdminCategoriesTab = () => {
	const dispatch = useDispatch();
	const categories = useSelector((state) => state.categories.list);
	const [form, setForm] = useState({name: '', icon: ''});
	const [saving, setSaving] = useState(false);

	const changeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setForm((previous) => ({...previous, [name]: value}));
	}, []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		setSaving(true);
		const added = await dispatch(addCategoryAction(form));
		setSaving(false);
		if (added) {
			setForm({name: '', icon: ''});
		}
	}, [dispatch, form]);

	const deleteHandler = useCallback((categoryId) => {
		dispatch(deleteCategoryAction(categoryId));
	}, [dispatch]);

	return (
		<div data-testid={'adminCategoriesTab'} className={css.tabBody}>
			<form className={css.categoryForm} onSubmit={submitHandler}>
				<FormField label="New category name" name="name" value={form.name} onChange={changeHandler} placeholder="e.g. Tiles Fitter" />
				<AppButton type="submit" loading={saving} icon={<Plus size={18} />}>Add category</AppButton>
			</form>

			<ul className={css.categoryGrid}>
				{categories.map((category) => <CategoryItem key={category.id} category={category} onDelete={deleteHandler} />)}
			</ul>
		</div>
	);
};

export default AdminCategoriesTab;
