import { getCompanyDatabase } from '../../config/database.js';
import CategoryModel from './categoryModel.js';
import _default from '../../utils/responseFormatter.js';
import { validationResult } from 'express-validator';

const { errorResponse, successResponse } = _default;

/**
 * Create a new category
 */
export const createCategory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), 'Validation errors'));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const categoryModel = new CategoryModel(companyDb);

        // Generate unique categoryId
        const lastCategoryId = await categoryModel.getLastCategoryId();
        let newCategoryId = 'CategoryID-1';
        if (lastCategoryId) {
            const lastId = parseInt(lastCategoryId.replace('CategoryID-', ''), 10);
            newCategoryId = `CategoryID-${lastId + 1}`;
        }

        const createdBy = req.user.userId;
        const { categoryName, parentCategoryIds = [] } = req.body;

        const categoryId = await categoryModel.createCategory({ categoryId: newCategoryId, categoryName, createdBy, parentCategoryIds });

        return res.status(201).json(successResponse({ categoryId }, 'Category created successfully'));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update category details
 */
export const updateCategory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), 'Validation errors'));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const categoryModel = new CategoryModel(companyDb);

        const categoryId = req.params.categoryId;
        const { categoryName, parentCategoryIds = [] } = req.body;
        const updatedBy = req.user.userId;

        await categoryModel.updateCategory(categoryId, { categoryName, updatedBy, parentCategoryIds });

        return res.status(200).json(successResponse({ categoryId }, 'Category updated successfully'));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

// Remove category controller
export const removeCategory = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const categoryModel = new CategoryModel(companyDb);

        const categoryId = req.query.categoryId; // Use query param for categoryId
        const parentCategoryId = req.query.parentCategoryId; // Use query param for parentCategoryId

        // Ensure parentCategoryId is not null before passing it to the model
        if (parentCategoryId === 'null') {
            // Convert 'null' string to null value
            parentCategoryId = null;
        }

        await categoryModel.removeCategory(categoryId, parentCategoryId);

        return res.status(200).json(successResponse('Category removed successfully'));
    } catch (err) {
        console.error(err);
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};


/**
 * Get category by ID
 */
export const getCategoryById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const categoryModel = new CategoryModel(companyDb);
        const categoryId = req.params.categoryId;

        // Fetch category details
        const category = await categoryModel.getCategoryById(categoryId);
        if (!category) {
            return res.status(404).json(errorResponse({}, 'Category not found'));
        }

        // Fetch parent categories recursively
        category.parentCategories = await categoryModel.getParentCategories(categoryId);

        // Fetch subcategories recursively
        category.subCategories = await fetchSubcategories(categoryId, categoryModel);

        return res.status(200).json(successResponse(category, 'Category fetched successfully'));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Recursively fetches subcategories using category_parent_category.
 */
const fetchSubcategories = async (parentCategoryId, categoryModel) => {
    const subcategories = await categoryModel.getSubcategories(parentCategoryId);
    
    for (const sub of subcategories) {
        sub.subCategories = await fetchSubcategories(sub.categoryId, categoryModel);
    }

    return subcategories;
};

/**
 * Get all categories as a hierarchical structure
 */
export const getAllCategories = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const categoryModel = new CategoryModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        const { rows, totalRecords } = await categoryModel.getAllCategories(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json(successResponse(
            { categories: rows }, 
            'Categories fetched successfully',
            { pagination: { totalRecords, totalPages, currentPage: page, pageSize } }
        ));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};
