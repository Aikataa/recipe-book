# Supabase Setup Guide

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your project URL and anon key from project settings

## 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in:

```
PUBLIC_SUPABASE_URL=https://your-project.supabase.co
PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key-here
```

## 3. Run SQL Setup

Run the following SQL files in your Supabase SQL Editor:

### Step 1: Run `supabase/schema.sql`
This creates:
- `profiles` table for user metadata
- RLS policies for recipes (public read, admin only write)
- Trigger for auto-creating profiles on signup

### Step 2: Run `supabase/storage.sql`
This creates:
- `recipe-images` storage bucket
- Storage policies (public read, admin only write)

## 4. Create Admin User

1. Go to Authentication > Users in Supabase Dashboard
2. Create a new user with email/password (e.g., `admin@example.com`)
3. Run this SQL to make them admin:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@example.com';
```

## 5. Data Migration (From Firebase)

### Export Firestore Data

1. Use Firebase CLI or manually export recipes collection:

```javascript
// In Firebase console or using admin SDK
const snapshot = await db.collection('recipes').get();
const recipes = snapshot.docs.map(doc => ({
  id: doc.id,
  ...doc.data(),
  // Convert Firestore Timestamp to ISO string
  createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
}));
```

### Transform Data (if needed)

Each recipe should have this structure:

```json
{
  "title": "Recipe Title",
  "description": "Description",
  "imageUrl": "https://...",
  "category": "dinner",
  "cookingTime": 30,
  "difficulty": "medium",
  "ingredients": [
    { "name": "Ingredient 1", "quantity": "2 cups" }
  ],
  "instructions": ["Step 1", "Step 2"],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Import to Supabase

1. Go to Table Editor > recipes in Supabase Dashboard
2. Use "Insert" to add rows, or bulk insert via SQL:

```sql
INSERT INTO public.recipes (title, description, imageUrl, category, cookingTime, difficulty, ingredients, instructions, createdAt)
VALUES 
  ('Recipe 1', 'Description', 'https://...', 'dinner', 30, 'easy', '[{"name":"ingredient"}]', '["step"]', '2024-01-01T00:00:00.000Z'),
  -- Add more recipes...
```

### Migrate Images

1. Download images from Firebase Storage
2. Upload to Supabase Storage via Dashboard (Storage > Files)
3. Update `imageUrl` in recipes to use Supabase public URLs

## 6. Build and Test

```bash
cd packages/web
pnpm dev
```

## Security Notes

- Keep `SUPABASE_SERVICE_ROLE_KEY` secret (never expose in frontend)
- Only use `PUBLIC_SUPABASE_ANON_KEY` in client-side code
- RLS policies enforce access control at database level
- All write operations require admin role

## Testing Admin Access

1. Log out if already logged in
2. Click "Login" button
3. Enter admin credentials
4. You should see "Add Recipe" button and "Logout"

## Troubleshooting

- Policies not working? Run SQL again to ensure policies exist
- Can't upload images? Check bucket exists and policies are correct
- Login failing? Verify user exists in auth.users and has admin role in profiles