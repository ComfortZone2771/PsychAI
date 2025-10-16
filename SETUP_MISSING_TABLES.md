# Setting Up Missing Tables

Based on the schema analysis, your project is missing the `profiles` and `organizations` tables which are required for proper user management and authentication. Here are the SQL commands to create these tables:

## 1. Organizations Table

```sql
CREATE TABLE public.organizations (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name character varying NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT NOW(),
    updated_at timestamp with time zone NOT NULL DEFAULT NOW(),
    CONSTRAINT organizations_pkey PRIMARY KEY (id)
);
```

## 2. Profiles Table

```sql
CREATE TABLE public.profiles (
    id uuid NOT NULL,
    organization_id uuid,
    first_name character varying,
    last_name character varying,
    email character varying,
    avatar_url character varying,
    created_at timestamp with time zone NOT NULL DEFAULT NOW(),
    updated_at timestamp with time zone NOT NULL DEFAULT NOW(),
    CONSTRAINT profiles_pkey PRIMARY KEY (id),
    CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT profiles_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
);
```

## 3. Enable Row Level Security (RLS)

```sql
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
```

## 4. RLS Policies

### Organizations Policies

```sql
-- Allow users to read organizations they belong to
CREATE POLICY "Users can read their own organization"
ON public.organizations
FOR SELECT
USING (id IN (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Allow authenticated users to create organizations
CREATE POLICY "Authenticated users can create organizations"
ON public.organizations
FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Allow organization members to update their organization
CREATE POLICY "Organization members can update their organization"
ON public.organizations
FOR UPDATE
USING (id IN (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
```

### Profiles Policies

```sql
-- Users can read their own profile
CREATE POLICY "Users can read their own profile"
ON public.profiles
FOR SELECT
USING (id = auth.uid());

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
USING (id = auth.uid());

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
WITH CHECK (id = auth.uid());
```

## 5. Apply Policies

```sql
ALTER TABLE public.organizations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
```

## 6. Triggers for Updated At

```sql
-- Function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for organizations
CREATE TRIGGER update_organizations_updated_at
BEFORE UPDATE ON public.organizations
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Triggers for profiles
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
```

## How to Apply These Changes

1. Go to your Supabase dashboard
2. Navigate to SQL Editor
3. Run each of the above SQL commands in order
4. After creating the tables, you may want to insert a default organization:

```sql
INSERT INTO public.organizations (name)
VALUES ('Default Organization');
```

Then you can create a user and associate them with the organization by inserting a profile record with the same ID as the auth user.
