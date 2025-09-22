import express from 'express';
import databaseSwitcher from '../middlewares/databaseSwitcher.js';
import authRoutes from '../components/Authentication/authRoutes.js';
import companiesRoutes from '../components/SystemCompanies/sysCompanyRoute.js';
import companyRoutes from '../components/Company/companyRoute.js';
import branchRoutes from '../components/Branch/branchRoute.js';
import userRoutes from '../components/User/userRoute.js';
import sysUserRoutes from '../components/SystemUsers/sysUserRoute.js';
import catergoryRoutes from '../components/Category/categoryRoute.js';
import supplierRoutes from '../components/Supplier/supplierRoute.js';
import distributorRoutes from '../components/Distributor/distributorRoute.js';
import productRoutes from '../components/Product/productRoute.js';
import grnRoutes from '../components/GRN/grnRoute.js';
import inventoryRoutes from '../components/Inventory/inventoryRoute.js';
import uomRoutes from '../components/UOM/uomRoute.js';
import orderRoutes from '../components/Order/orderRoute.js';
import payMethodRoutes from '../components/PayMethod/payMethodRoute.js';
import dailyBalanceRoutes from '../components/DailyBalance/DailyBalanceRoute.js';
import customerRoutes from '../components/Customer/customerRoute.js';
import prescriptionRoutes from '../components/Prescription/prescriptionRoute.js';
import discountRoutes from '../components/Discount/discountRoute.js';

const router = express.Router();

// Register Sub-Main Routes for the System Admin
router.use('/sys-companies', databaseSwitcher, companiesRoutes);
router.use('/sys-users', sysUserRoutes);
// Register Sub-Main Routes
router.use('/auth', databaseSwitcher, authRoutes);
router.use('/company', companyRoutes);
router.use('/branch', branchRoutes);
router.use('/user', userRoutes);
router.use('/category', catergoryRoutes);
router.use('/supplier', supplierRoutes);
router.use('/distributor', distributorRoutes);
router.use('/product', productRoutes);
router.use('/grn', grnRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/uom', uomRoutes);
router.use('/order', orderRoutes);
router.use('/payMethod', payMethodRoutes);
router.use('/daily-balance', dailyBalanceRoutes);
router.use('/customer', customerRoutes);
router.use('/prescription', prescriptionRoutes);
router.use('/discount', discountRoutes);

// 404 handler for unknown routes
router.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found",
    });
});

export default router;