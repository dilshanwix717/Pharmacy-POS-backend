// class CategoryModel {
//     constructor(db) {
//         this.db = db;
//     }

//     // Get the last category ID
//     async getLastCategoryId() {
//         try {
//             const [rows] = await this.db.query(
//                 `SELECT categoryId FROM category ORDER BY CAST(SUBSTRING(categoryId, 12) AS UNSIGNED) DESC LIMIT 1`
//             );
//             return rows[0]?.categoryId;
//         } catch (err) {
//             console.error(`Error fetching last category ID: ${err.message}`);
//             throw new Error("Error fetching last category ID");
//         }
//     }

//     // Create category
//     async createCategory(details) {
//         try {
//             const { categoryId, categoryName, createdBy, parentCategoryIds } = details;
//             await this.db.query(
//                 `INSERT INTO category (categoryId, categoryName, createdBy) VALUES (?, ?, ?)`,
//                 [categoryId, categoryName, createdBy]
//             );

//             // Insert into category_parent_category table
//             const parentEntries = parentCategoryIds.length
//                 ? parentCategoryIds.map(parentId => [categoryId, parentId])
//                 : [[categoryId, null]]; // If no parent, store null

//             await this.db.query(
//                 `INSERT INTO category_parent_category (categoryId, parentCategoryId) VALUES ?`,
//                 [parentEntries]
//             );

//             return categoryId;
//         } catch (err) {
//             console.error(`Error creating category: ${err.message}`);
//             throw new Error("Error creating category");
//         }
//     }

//     // Update category
//     async updateCategory(categoryId, details) {
//         try {
//             const { categoryName, updatedBy, parentCategoryIds } = details;

//             await this.db.query(
//                 `UPDATE category SET categoryName = ?, updatedBy = ? WHERE categoryId = ?`,
//                 [categoryName, updatedBy, categoryId]
//             );

//             // Remove old parent relationships
//             await this.db.query(`DELETE FROM category_parent_category WHERE categoryId = ?`, [categoryId]);

//             // Insert new parent relationships
//             const parentEntries = parentCategoryIds.length
//                 ? parentCategoryIds.map(parentId => [categoryId, parentId])
//                 : [[categoryId, null]];

//             await this.db.query(
//                 `INSERT INTO category_parent_category (categoryId, parentCategoryId) VALUES ?`,
//                 [parentEntries]
//             );

//             return categoryId;
//         } catch (err) {
//             console.error(`Error updating category: ${err.message}`);
//             throw new Error("Error updating category");
//         }
//     }

//     async removeCategory(categoryId, parentCategoryId) {
//         try {
//             const previousCategoryId = categoryId;
//             const previousParentCategoryId = parentCategoryId;

//             if (parentCategoryId !== null) {
//                 // Delete the record with the matching categoryId and parentCategoryId
//                 await this.db.query(
//                     `DELETE FROM category_parent_category WHERE categoryId = ? AND parentCategoryId = ? LIMIT 1`,
//                     [categoryId, parentCategoryId]
//                 );

//                 // Re-insert the same record
//                 await this.db.query(
//                     `INSERT INTO category_parent_category (categoryId, parentCategoryId, status) VALUES (?, ?, 'inactive')`,
//                     [previousCategoryId, previousParentCategoryId]
//                 );
//             } else {
//                 // If parentCategoryId is null, handle the case accordingly
//                 await this.db.query(
//                     `DELETE FROM category_parent_category WHERE categoryId = ? AND parentCategoryId IS NULL LIMIT 1`,
//                     [categoryId]
//                 );

//                 // Re-insert the same record (although, ensure this behavior is what you want)
//                 await this.db.query(
//                     `INSERT INTO category_parent_category (categoryId, parentCategoryId, status) VALUES (?, ?, 'inactive')`,
//                     [previousCategoryId, previousParentCategoryId]
//                 );
//             }

//         } catch (err) {
//             console.error(`Error removing category: ${err.message}`);
//             throw new Error("Error removing category");
//         }
//     }


//     // Get category details
//     async getCategoryById(categoryId) {
//         const [categoryRows] = await this.db.execute(
//             `SELECT * FROM category WHERE categoryId = ?`,
//             [categoryId]
//         );

//         if (categoryRows.length === 0) return null;
//         const category = categoryRows[0];

//         // Get parent categories
//         const [parentRows] = await this.db.execute(
//             `SELECT parentCategoryId FROM category_parent_category WHERE categoryId = ?`,
//             [categoryId]
//         );
//         category.parentCategoryIds = parentRows.map(pc => pc.parentCategoryId).filter(id => id !== null);

//         return category;
//     }

//     // Get direct subcategories from category_parent_category
//     async getSubcategories(categoryId) {
//         const [subCategoryRows] = await this.db.execute(
//             `SELECT c.* FROM category c 
//              JOIN category_parent_category cp ON c.categoryId = cp.categoryId
//              WHERE cp.parentCategoryId = ?`,
//             [categoryId]
//         );

//         return subCategoryRows;
//     }

//     // Get all parent categories recursively
//     async getParentCategories(categoryId) {
//         const parents = [];
//         let queue = [categoryId];

//         while (queue.length > 0) {
//             const currentId = queue.shift();

//             const [parentRows] = await this.db.execute(
//                 `SELECT c.* FROM category c 
//                  JOIN category_parent_category cp ON c.categoryId = cp.parentCategoryId
//                  WHERE cp.categoryId = ?`,
//                 [currentId]
//             );

//             if (parentRows.length > 0) {
//                 parents.push(...parentRows);
//                 queue.push(...parentRows.map(p => p.categoryId));
//             }
//         }

//         return parents;
//     }
    
//     // Get all categories with hierarchical structure and pagination
//     async getAllCategories(page = 1, pageSize = 10) {
//         try {
//             const offset = (page - 1) * pageSize;

//             // Get paginated categories
//             const [categories] = await this.db.query(
//                 // `SELECT * FROM category LIMIT ?, ?`,
//                 `SELECT c.categoryId, c.categoryName, cp.parentCategoryId, cp.status
//                     from category c
//                     JOIN category_parent_category cp
//                     ON c.categoryId = cp.categoryId
//                     where cp.status= 'active'
//                     order by c.categoryId LIMIT ?, ?`,
//                 [offset, pageSize]
//             );

//             // Get total count of categories
//             const [[{ totalRecords }]] = await this.db.query(
//                 `SELECT COUNT(*) as totalRecords FROM category`
//             );

//             // Get all category relationships
//             const [relationships] = await this.db.query(
//                 `SELECT * FROM category_parent_category`
//             );

//             // Map categories
//             const categoryMap = Object.fromEntries(
//                 categories.map(cat => [cat.categoryId, { ...cat, parentCategoryIds: [] }])
//             );

//             // Assign parent categories
//             relationships.forEach(({ categoryId, parentCategoryId }) => {
//                 if (parentCategoryId && categoryMap[categoryId]) {
//                     categoryMap[categoryId].parentCategoryIds.push(parentCategoryId);
//                 }
//             });

//             return { rows: Object.values(categoryMap), totalRecords };
//         } catch (err) {
//             console.error(`Error getting categories: ${err.message}`);
//             throw new Error("Error getting categories");
//         }
//     }
// }

// export default CategoryModel;
class CategoryModel {
    constructor(db) {
        this.db = db;
    }

    // Helper function to execute queries and release the connection
    async executeQuery(query, params = []) {
        let connection;
        try {
            // Get a connection from the pool
            connection = await this.db.getConnection();
            const [rows] = await connection.query(query, params);
            return rows;
        } catch (err) {
            console.error(`Error executing query: ${err.message}`);
            throw new Error(`Error executing query: ${err.message}`);
        } finally {
            // Release the connection back to the pool
            if (connection) connection.release();
        }
    }

    // Get the last category ID
    async getLastCategoryId() {
        try {
            const rows = await this.executeQuery(
                `SELECT categoryId FROM category ORDER BY CAST(SUBSTRING(categoryId, 12) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows[0]?.categoryId;
        } catch (err) {
            console.error(`Error fetching last category ID: ${err.message}`);
            throw new Error("Error fetching last category ID");
        }
    }

    // Create category
    async createCategory(details) {
        let conn = await this.db.getConnection();
        try {
            const { categoryId, categoryName, createdBy, parentCategoryIds } = details;

            // Insert into category table
            await conn.query(
                `INSERT INTO category (categoryId, categoryName, createdBy) VALUES (?, ?, ?)`,
                [categoryId, categoryName, createdBy]
            );

            // Insert into category_parent_category table
            const parentEntries = parentCategoryIds.length
                ? parentCategoryIds.map(parentId => [categoryId, parentId])
                : [[categoryId, null]]; // If no parent, store null

            await conn.query(
                `INSERT INTO category_parent_category (categoryId, parentCategoryId) VALUES ?`,
                [parentEntries]
            );

            return categoryId;
        } catch (err) {
            console.error(`Error creating category: ${err.message}`);
            throw new Error("Error creating category");
        } finally {
            if (conn) conn.release();
        }
    }

    // Update category
    async updateCategory(categoryId, details) {
        let conn = await this.db.getConnection();
        try {
            const { categoryName, updatedBy, parentCategoryIds } = details;

            // Update category table
            await conn.query(
                `UPDATE category SET categoryName = ?, updatedBy = ? WHERE categoryId = ?`,
                [categoryName, updatedBy, categoryId]
            );

            // Remove old parent relationships
            await conn.query(
                `DELETE FROM category_parent_category WHERE categoryId = ?`,
                [categoryId]
            );

            // Insert new parent relationships
            const parentEntries = parentCategoryIds.length
                ? parentCategoryIds.map(parentId => [categoryId, parentId])
                : [[categoryId, null]];

            await conn.query(
                `INSERT INTO category_parent_category (categoryId, parentCategoryId) VALUES ?`,
                [parentEntries]
            );

            return categoryId;
        } catch (err) {
            console.error(`Error updating category: ${err.message}`);
            throw new Error("Error updating category");
        } finally {
            if (conn) conn.release();
        }
    }

    // Remove category
    async removeCategory(categoryId, parentCategoryId) {
        let conn = await this.db.getConnection();
        try {
            const previousCategoryId = categoryId;
            const previousParentCategoryId = parentCategoryId;

            if (parentCategoryId !== null) {
                // Delete the record with the matching categoryId and parentCategoryId
                await conn.query(
                    `DELETE FROM category_parent_category WHERE categoryId = ? AND parentCategoryId = ? LIMIT 1`,
                    [categoryId, parentCategoryId]
                );

                // Re-insert the same record
                await conn.query(
                    `INSERT INTO category_parent_category (categoryId, parentCategoryId, status) VALUES (?, ?, 'inactive')`,
                    [previousCategoryId, previousParentCategoryId]
                );
            } else {
                // If parentCategoryId is null, handle the case accordingly
                await conn.query(
                    `DELETE FROM category_parent_category WHERE categoryId = ? AND parentCategoryId IS NULL LIMIT 1`,
                    [categoryId]
                );

                // Re-insert the same record
                await conn.query(
                    `INSERT INTO category_parent_category (categoryId, parentCategoryId, status) VALUES (?, ?, 'inactive')`,
                    [previousCategoryId, previousParentCategoryId]
                );
            }
        } catch (err) {
            console.error(`Error removing category: ${err.message}`);
            throw new Error("Error removing category");
        } finally {
            if (conn) conn.release();
        }
    }

    // Get category details
    async getCategoryById(categoryId) {
        try {
            const categoryRows = await this.executeQuery(
                `SELECT * FROM category WHERE categoryId = ?`,
                [categoryId]
            );

            if (categoryRows.length === 0) return null;
            const category = categoryRows[0];

            // Get parent categories
            const parentRows = await this.executeQuery(
                `SELECT parentCategoryId FROM category_parent_category WHERE categoryId = ?`,
                [categoryId]
            );
            category.parentCategoryIds = parentRows.map(pc => pc.parentCategoryId).filter(id => id !== null);

            return category;
        } catch (err) {
            console.error(`Error fetching category by ID: ${err.message}`);
            throw new Error("Error fetching category by ID");
        }
    }

    // Get direct subcategories from category_parent_category
    async getSubcategories(categoryId) {
        try {
            const subCategoryRows = await this.executeQuery(
                `SELECT c.* FROM category c 
                 JOIN category_parent_category cp ON c.categoryId = cp.categoryId
                 WHERE cp.parentCategoryId = ?`,
                [categoryId]
            );

            return subCategoryRows;
        } catch (err) {
            console.error(`Error fetching subcategories: ${err.message}`);
            throw new Error("Error fetching subcategories");
        }
    }

    // Get all parent categories recursively
    async getParentCategories(categoryId) {
        try {
            const parents = [];
            let queue = [categoryId];

            while (queue.length > 0) {
                const currentId = queue.shift();

                const parentRows = await this.executeQuery(
                    `SELECT c.* FROM category c 
                     JOIN category_parent_category cp ON c.categoryId = cp.parentCategoryId
                     WHERE cp.categoryId = ?`,
                    [currentId]
                );

                if (parentRows.length > 0) {
                    parents.push(...parentRows);
                    queue.push(...parentRows.map(p => p.categoryId));
                }
            }

            return parents;
        } catch (err) {
            console.error(`Error fetching parent categories: ${err.message}`);
            throw new Error("Error fetching parent categories");
        }
    }

    // Get all categories with hierarchical structure and pagination
    async getAllCategories(page = 1, pageSize = 10) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
            const offset = (page - 1) * pageSize;
    
            // Step 1: Fetch distinct category IDs first
            const [categoryIds] = await connection.query(
                `SELECT DISTINCT c.categoryId
                 FROM category c
                 JOIN category_parent_category cp ON cp.categoryId = c.categoryId
                 ORDER BY CAST(SUBSTRING(c.categoryId, 12) AS UNSIGNED) ASC
                 LIMIT ?, ?`,
                [offset, pageSize]
            );
    
            if (categoryIds.length === 0) {
                return { rows: [], totalRecords: 0 };
            }
    
            // Extract category IDs for use in the next query
            const categoryIdList = categoryIds.map(row => row.categoryId);
    
            // Step 2: Fetch category details for the paginated IDs
            const [categories] = await connection.query(
                `SELECT c.categoryId, c.categoryName, cp.status
                 FROM category c
                 JOIN category_parent_category cp ON cp.categoryId = c.categoryId
                 WHERE c.categoryId IN (?)`,
                [categoryIdList]
            );
    
            // Step 3: Fetch total record count
            const [[{ totalRecords }]] = await connection.query(
                `SELECT COUNT(DISTINCT c.categoryId) AS totalRecords
                 FROM category c
                 JOIN category_parent_category cp ON cp.categoryId = c.categoryId`
            );
    
            // Step 4: Get all category relationships
            const [relationships] = await connection.query(
                `SELECT categoryId, parentCategoryId, status FROM category_parent_category`
            );
    
            // Step 5: Map categories and assign parent categories
            const categoryMap = Object.fromEntries(
                categories.map(cat => [cat.categoryId, { ...cat, parentCategoryIds: [] }])
            );
    
            relationships.forEach(({ categoryId, parentCategoryId }) => {
                if (parentCategoryId && categoryMap[categoryId]) {
                    categoryMap[categoryId].parentCategoryIds.push(parentCategoryId);
                }
            });
    
            await connection.commit();
            return { rows: Object.values(categoryMap), totalRecords };
        } catch (err) {
            await connection.rollback();
            console.error(`Error getting categories: ${err.message}`);
            throw new Error("Error getting categories");
        } finally {
            connection.release();
        }
    }
    
    
    // async getAllCategories(page = 1, pageSize = 10) {
    //     const connection = await this.db.getConnection();
    //     try {
    //         await connection.beginTransaction();
    //         const offset = (page - 1) * pageSize;
    
    //         // Step 1: Get unique active categories with pagination
    //         const [categories] = await connection.query(
    //             `SELECT c.categoryId, c.categoryName
    //              FROM category c
    //              WHERE EXISTS (
    //                  SELECT 1 FROM category_parent_category cp
    //                  WHERE cp.categoryId = c.categoryId AND cp.status = 'active'
    //              )
    //              ORDER BY CAST(SUBSTRING(c.categoryId, 12) AS UNSIGNED) ASC
    //              LIMIT ?, ?`,
    //             [offset, pageSize]
    //         );
    
    //         // Step 2: Get total count of unique active categories
    //         const [[{ totalRecords }]] = await connection.query(
    //             `SELECT COUNT(*) AS totalRecords
    //              FROM category c
    //              WHERE EXISTS (
    //                  SELECT 1 FROM category_parent_category cp
    //                  WHERE cp.categoryId = c.categoryId AND cp.status = 'active'
    //              )`
    //         );
    
    //         // Step 3: Get all active category relationships
    //         const [relationships] = await connection.query(
    //             `SELECT * FROM category_parent_category WHERE status = 'active'`
    //         );
    
    //         // Step 4: Map categories and assign parent categories
    //         const categoryMap = Object.fromEntries(
    //             categories.map(cat => [cat.categoryId, { ...cat, parentCategoryIds: [] }])
    //         );
    
    //         relationships.forEach(({ categoryId, parentCategoryId }) => {
    //             if (parentCategoryId && categoryMap[categoryId]) {
    //                 categoryMap[categoryId].parentCategoryIds.push(parentCategoryId);
    //             }
    //         });
    
    //         await connection.commit();
    //         return { rows: Object.values(categoryMap), totalRecords };
    //     } catch (err) {
    //         await connection.rollback();
    //         console.error(`Error getting categories: ${err.message}`);
    //         throw new Error("Error getting categories");
    //     } finally {
    //         // Release the connection back to the pool
    //         connection.release();
    //     }
    // }

}

export default CategoryModel;