
-- Hide super_admin from non-super-admin role reads via policies on user_roles
DROP POLICY IF EXISTS "admins manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "own roles read" ON public.user_roles;

CREATE POLICY "own roles read"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can read/manage non-super-admin rows
CREATE POLICY "admins read non-super roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin') AND role <> 'super_admin');

CREATE POLICY "admins insert non-super roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND role <> 'super_admin');

CREATE POLICY "admins delete non-super roles"
  ON public.user_roles FOR DELETE
  USING (public.has_role(auth.uid(), 'admin') AND role <> 'super_admin');

-- Super admins can read/manage everything
CREATE POLICY "super admins read all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "super admins manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- Private super admin audit log
CREATE TABLE IF NOT EXISTS public.super_admin_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  action text NOT NULL,
  target_id uuid,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.super_admin_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super admins read audit"
  ON public.super_admin_audit FOR SELECT
  USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "any authenticated insert audit"
  ON public.super_admin_audit FOR INSERT
  TO authenticated
  WITH CHECK (true);
