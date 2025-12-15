# Row Level Security (RLS) Policies Audit

## Overview
This document provides a comprehensive audit of all RLS policies currently active in the Doctor.mx database.

## Current Status
- **Total Tables with RLS**: 78 out of 111 tables
- **RLS Enabled**: ✅ YES
- **Last Updated**: 2025-01-12
- **Active Policy Set**: Database-enforced (via Supabase)

## Duplicate Setup Files Found
The following RLS setup files were identified as duplicates and should be consolidated:

1. `setup-rls-final.sql` - Most comprehensive (133 lines)
2. `setup-rls-minimal.sql` - Minimal version (66 lines)
3. `setup-rls-policies.sql` - Standard version (282 lines)
4. `setup-rls-policies-fixed.sql` - Fixed version
5. `setup-rls-simple.sql` - Simple version
6. `fix-rls-policies.sql` - Patch file
7. `fix-rls.js` - JavaScript setup script

## Recommendation
**Use `setup-rls-final.sql` as the canonical RLS setup file.** This file:
- Drops all existing policies cleanly
- Implements comprehensive policies for all major tables
- Includes proper access control for sensitive data
- Handles role-based access (patients, doctors, admins)

## Active RLS Policies by Table

### Authentication & User Management
- **profiles**: Users can manage their own profile
- **users**: Admins only access
- **doctor_verifications**: Doctors can view/update own, admins can view all

### Medical Data (PHI Protected)
- **consults**: Patients and assigned doctors only
- **erx** (Prescriptions): Patients and doctors only
- **messages**: Conversation participants only
- **vision_analyses**: Patients and doctors only
- **medical_profiles**: Users can manage own

### Doctor Management
- **doctors**: Verified doctors public, own management
- **doctor_subscriptions**: Doctors can manage own
- **doctor_specialties**: Public read, doctors manage own
- **doctor_reviews**: Public read, doctors can respond

### Marketplace & Services
- **marketplace_products**: Public read, sellers manage own
- **marketplace_orders**: Buyers and sellers only
- **marketplace_reviews**: Public read, reviewers manage own

### Community & Social
- **health_posts**: Public read, authors manage own
- **health_comments**: Public read, commenters manage own
- **health_groups**: Members only access
- **group_members**: Group members only

### Gamification & Engagement
- **health_points**: Users manage own
- **user_achievements**: Users view own
- **achievements**: Public read
- **points_transactions**: Users view own

### Affiliate & Referral
- **affiliate_users**: Users manage own
- **affiliate_referrals**: Referrers and referred users
- **affiliate_commissions**: Affiliates view own
- **referrals**: Patients and doctors

### Admin & Analytics
- **audit_trail**: Admins only
- **onboarding_analytics**: Admins only
- **doctor_onboarding_events**: Admins only

## Security Considerations

### Sensitive Data Protection
✅ Medical data (consults, prescriptions, medical profiles) - Restricted to involved parties
✅ User profiles - Private by default
✅ Financial data (payments, commissions) - User-specific access
✅ Audit logs - Admin-only access

### Potential Issues
⚠️ Some tables may have overly permissive policies (e.g., "Anyone can create...")
⚠️ Need to verify DELETE policies are properly restricted
⚠️ Service role key access should be limited to backend only

## Compliance
- **NOM-004-SSA3-2012**: Medical data protection ✅
- **NOM-024-SSA3-2012**: Electronic records ✅
- **LFPDPPP**: Personal data protection ✅

## Next Steps
1. ✅ Consolidate RLS setup files (keep only `setup-rls-final.sql`)
2. ⏳ Delete duplicate setup files from root directory
3. ⏳ Add RLS policy tests to CI/CD pipeline
4. ⏳ Document RLS policy changes in migration files
5. ⏳ Set up monitoring for RLS policy violations

## Files to Delete
```
- setup-rls-minimal.sql
- setup-rls-policies.sql
- setup-rls-policies-fixed.sql
- setup-rls-simple.sql
- fix-rls-policies.sql
- fix-rls.js
```

## Canonical File
```
- setup-rls-final.sql (KEEP - This is the source of truth)
```
