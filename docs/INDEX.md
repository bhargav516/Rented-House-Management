# Documentation Index

This folder contains all documentation for the Rented House Management System.

## 📚 Table of Contents

### 🚀 Getting Started
- [LOCAL_SETUP.md](LOCAL_SETUP.md) - Local development environment setup
- [SETUP.md](SETUP.md) - General setup instructions
- [RUN_AND_TEST.md](RUN_AND_TEST.md) - How to run and test the application

### 📖 Feature Documentation
- [FEATURE_GUIDE.md](FEATURE_GUIDE.md) - Complete feature guide
- [UI_FLOW.md](UI_FLOW.md) - User interface flow documentation
- [SUMMARY.md](SUMMARY.md) - Project summary

### 🏠 Core Features

#### Houses & Buildings
- [HOUSES_TENANTS_PAGES.md](HOUSES_TENANTS_PAGES.md) - Houses and Tenants pages implementation
- [HOUSES_TENANTS_SUMMARY.md](HOUSES_TENANTS_SUMMARY.md) - Summary of houses and tenants features
- [ADD_ELECTRICITY_ACCOUNT_ID.md](ADD_ELECTRICITY_ACCOUNT_ID.md) - Electricity account ID feature

#### Tenant Management
- [TENANT_DOCUMENT_UPLOAD_FEATURE.md](TENANT_DOCUMENT_UPLOAD_FEATURE.md) - Document upload functionality
- [TENANT_SETTLEMENT_FEATURE.md](TENANT_SETTLEMENT_FEATURE.md) - Tenant settlement feature
- [SETTLEMENT_IMPLEMENTATION_SUMMARY.md](SETTLEMENT_IMPLEMENTATION_SUMMARY.md) - Settlement implementation details
- [SETTLEMENT_VISUAL_GUIDE.md](SETTLEMENT_VISUAL_GUIDE.md) - Visual guide for settlements
- [CUSTOM_TENANT_TERMS_FEATURE.md](CUSTOM_TENANT_TERMS_FEATURE.md) - Custom rent terms for tenants

#### Rent Management
- [RENT_MANAGEMENT_FEATURE.md](RENT_MANAGEMENT_FEATURE.md) - Rent management system
- [RENT_IMPLEMENTATION_SUMMARY.md](RENT_IMPLEMENTATION_SUMMARY.md) - Rent implementation summary
- [RENT_QUICK_START.md](RENT_QUICK_START.md) - Quick start guide for rent management
- [MONTHLY_RENT_GRAPH_FEATURE.md](MONTHLY_RENT_GRAPH_FEATURE.md) - Monthly rent statistics and graphs

### 🔧 Troubleshooting & Fixes

#### Bug Fixes
- [BUILDING_EDIT_BUTTON_FIX.md](BUILDING_EDIT_BUTTON_FIX.md) - Building edit button fix
- [FILTER_FIX_SUMMARY.md](FILTER_FIX_SUMMARY.md) - Rent graph filter fix
- [FIX_REGISTER_TENANT_REDIRECT.md](FIX_REGISTER_TENANT_REDIRECT.md) - Tenant registration redirect fix
- [FIX_TENANT_CACHE_ISSUE.md](FIX_TENANT_CACHE_ISSUE.md) - Tenant cache eviction fix
- [FIX_TENANT_NOT_SHOWING_IN_LIST.md](FIX_TENANT_NOT_SHOWING_IN_LIST.md) - Tenant list display fix
- [FIX_RENT_DISPLAY.md](FIX_RENT_DISPLAY.md) - Rent display fix
- [FIX_HOUSE_FLOOR_SELECTION.md](FIX_HOUSE_FLOOR_SELECTION.md) - House floor selection fix
- [FIX_FETCH_BUILDINGS.md](FIX_FETCH_BUILDINGS.md) - Building fetch fix
- [FIX_CIRCULAR_REFERENCE.md](FIX_CIRCULAR_REFERENCE.md) - Circular reference fix

#### Database & Schema
- [REMOVE_RENT_AMOUNT_COLUMN.md](REMOVE_RENT_AMOUNT_COLUMN.md) - Rent amount column removal
- [FIX_REDIS_CACHE_RENTAMOUNT.md](FIX_REDIS_CACHE_RENTAMOUNT.md) - Redis cache rent amount fix
- [FIX_REDIS_LOCALDATETIME.md](FIX_REDIS_LOCALDATETIME.md) - Redis LocalDateTime serialization fix

#### Development Environment
- [JAVA_VERSION_FIX.md](JAVA_VERSION_FIX.md) - Java version compatibility fix
- [LOMBOK_JAVA21_ISSUE.md](LOMBOK_JAVA21_ISSUE.md) - Lombok and Java 21 compatibility

### 🐛 Debugging Guides
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - General troubleshooting guide
- [DEBUG_TENANTS_NOT_SHOWING.md](DEBUG_TENANTS_NOT_SHOWING.md) - Debugging tenant display issues
- [FETCH_BUILDINGS_DEBUG.md](FETCH_BUILDINGS_DEBUG.md) - Debugging building fetch issues

### 🧪 Testing
- [API_TEST.md](API_TEST.md) - API testing documentation

## 📂 Document Categories

### By Type
- **Setup Guides**: LOCAL_SETUP.md, SETUP.md, RUN_AND_TEST.md
- **Feature Docs**: All *_FEATURE.md and *_IMPLEMENTATION_SUMMARY.md files
- **Bug Fixes**: All FIX_*.md files
- **Debugging**: All DEBUG_*.md files

### By Priority
**Essential Reading**:
1. LOCAL_SETUP.md
2. FEATURE_GUIDE.md
3. TROUBLESHOOTING.md

**Feature Implementation**:
1. HOUSES_TENANTS_PAGES.md
2. RENT_MANAGEMENT_FEATURE.md
3. TENANT_SETTLEMENT_FEATURE.md

**Bug Fixes & Issues**:
- Check FIX_*.md files for specific issues you encounter

## 🔍 Quick Find

Looking for something specific? Use this guide:

| What you need | Document |
|---------------|----------|
| Setup local environment | LOCAL_SETUP.md |
| Run the application | RUN_AND_TEST.md |
| Understand rent system | RENT_MANAGEMENT_FEATURE.md |
| Tenant registration issues | FIX_REGISTER_TENANT_REDIRECT.md |
| Cache problems | FIX_TENANT_CACHE_ISSUE.md or FIX_REDIS_*.md |
| Database schema changes | REMOVE_RENT_AMOUNT_COLUMN.md |
| Settlement calculations | SETTLEMENT_VISUAL_GUIDE.md |
| API testing | API_TEST.md |

## 📝 Contributing

When adding new documentation:
1. Place it in the `/docs` folder
2. Use a descriptive filename in UPPERCASE_WITH_UNDERSCORES.md format
3. Update this INDEX.md file with a link to your new document
4. Categorize it appropriately

## 📌 Notes

- All dates in documentation follow the format: YYYY-MM-DD
- Code examples use appropriate syntax highlighting
- File paths are relative to the project root
- Keep README.md in the project root for GitHub visibility

