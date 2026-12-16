// The /docs page (Swagger UI) is built from this description. Edit it when you add or change endpoints.
const err = (description, code, message) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: { code, message } } } },
});
const ok = (description, example) => ({
  description,
  content: { 'application/json': { example } },
});
const body = (example, required) => ({
  required: true,
  content: { 'application/json': { schema: { type: 'object', required, properties: Object.fromEntries(Object.keys(example).map((k) => [k, { type: 'string' }])) }, example } },
});

const user = {
  id: 1, public_id: 'SOV-8821-IN', full_name: 'Vikramaditya Singhania', display_name: 'Vikramaditya S.',
  title: 'Managing Patron', email: 'vikramaditya@example.com', phone: '+919820188921',
  membership_tier: 'private', kyc_tier: 2, kyc_status: 'verified', role: 'member',
};
const tokens = {
  access_token: 'eyJhbGciOi... (use this in the Authorize button)',
  refresh_token: 'iqajJt-sq... (use this only in /refresh)',
  token_type: 'bearer', expires_in: 900, user,
};
const secured = [{ bearerAuth: [] }];
const validation = err('The data sent is missing or badly formed', 'validation_error', 'Please check the highlighted fields');

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Aureus Reserve - Login & Forgot Password API',
    version: '1.0.0',
    description:
      'Login the member or staff, keep the session alive, and reset a forgotten password with an emailed link.\n\n' +
      'Every error looks like `{"error": {"code": "...", "message": "..."}}`.\n\n' +
      'To try protected endpoints: log in, copy the **access_token**, press **Authorize** and paste it.',
  },
  tags: [{ name: 'Login' }, { name: 'Forgot password (email link)' }, { name: 'System' }],
  paths: {
    '/api/auth/login': {
      post: {
        tags: ['Login'], summary: 'Member login (Continue button)',
        requestBody: body({ identifier: 'vikramaditya@example.com', password: 'Sovereign@2025' }, ['identifier', 'password']),
        responses: {
          200: ok('Logged in', tokens),
          401: err('Wrong email/mobile or password (same message for unknown users)', 'invalid_credentials', 'Incorrect email/mobile number or password'),
          403: err('Correct password but the account is frozen/closed', 'account_unavailable', 'Your account is frozen. Please contact your concierge.'),
          422: validation,
          423: err('Too many wrong passwords. Locked for 30 minutes', 'account_locked', 'Too many wrong attempts. Your account is locked temporarily.'),
          429: err('Too many failed attempts from this IP', 'too_many_attempts', 'Too many attempts. Please try again later.'),
        },
      },
    },
    '/api/auth/admin/login': {
      post: {
        tags: ['Login'], summary: 'Staff login (admin dashboard)',
        requestBody: body({ identifier: 'alexander.vance@example.com', password: 'Sovereign@2025' }, ['identifier', 'password']),
        responses: { 200: ok('Logged in', { ...tokens, user: { ...user, role: 'super_admin' } }), 401: err('Wrong details, or a member account on the staff portal', 'invalid_credentials', 'Incorrect email/mobile number or password'), 422: validation, 423: err('Locked', 'account_locked', 'Too many wrong attempts. Your account is locked temporarily.') },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Login'], summary: 'Swap a refresh token for a new pair (each refresh token works once)',
        requestBody: body({ refresh_token: 'iqajJt-sq...' }, ['refresh_token']),
        responses: { 200: ok('New tokens', tokens), 401: err('Unknown, expired or already used token', 'session_revoked', 'This session is no longer valid. Please sign in again'), 422: validation },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Login'], summary: 'Sign out this device', security: secured,
        responses: { 200: ok('Signed out', { message: 'Signed out' }), 401: err('Missing or invalid token', 'not_authenticated', 'Please sign in') },
      },
    },
    '/api/auth/logout-all': {
      post: {
        tags: ['Login'], summary: 'Sign out every device', security: secured,
        responses: { 200: ok('Done', { message: 'Signed out of 2 device(s)' }), 401: err('Missing or invalid token', 'not_authenticated', 'Please sign in') },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Login'], summary: 'Who am I?', security: secured,
        responses: { 200: ok('The logged-in user', user), 401: err('Missing, expired or revoked token', 'not_authenticated', 'Please sign in') },
      },
    },
    '/api/auth/password/forgot': {
      post: {
        tags: ['Forgot password (email link)'], summary: 'Step 1: email me a reset link',
        description: 'Always answers with the same message, whether the account exists or not. `dev_reset_link` appears only in development when DEV_RETURN_RESET_LINK=true.',
        requestBody: body({ email: 'vikramaditya@example.com' }, ['email']),
        responses: {
          200: ok('Same answer for every email', { message: 'If an account exists for this email address, we have sent a password reset link to it.', dev_reset_link: 'http://localhost:3000/reset-password?token=HrK77jxjyqw2...' }),
          422: err('Not an email address', 'invalid_email', 'Enter a valid email address'),
          429: err('Too many requests from this IP', 'too_many_attempts', 'Too many requests. Please try again later.'),
        },
      },
    },
    '/api/auth/password/reset/validate': {
      post: {
        tags: ['Forgot password (email link)'], summary: 'Step 2: the reset page calls this when it opens (is the link still good?)',
        requestBody: body({ token: 'HrK77jxjyqw2... (the text after token= in the link)' }, ['token']),
        responses: { 200: ok('Link is valid', { valid: true, email: 'vi***@example.com' }), 400: err('Link used, expired or made up', 'invalid_reset_link', 'This reset link is invalid or has expired. Please request a new one.') },
      },
    },
    '/api/auth/password/reset': {
      post: {
        tags: ['Forgot password (email link)'], summary: 'Step 3: save the new password',
        requestBody: body({ token: 'HrK77jxjyqw2...', new_password: 'Brand#New2026', confirm_password: 'Brand#New2026' }, ['token', 'new_password', 'confirm_password']),
        responses: {
          200: ok('Password changed, all devices signed out', { message: 'Password updated. Please sign in with your new password.' }),
          400: err('Link used, expired or made up', 'invalid_reset_link', 'This reset link is invalid or has expired. Please request a new one.'),
          422: { description: 'Weak password, same as the old one, or the two fields differ', content: { 'application/json': { example: { error: { code: 'weak_password', message: 'Choose a stronger password', problems: ['Add an uppercase letter', 'Add a number'] } } } } },
        },
      },
    },
    '/health': {
      get: { tags: ['System'], summary: 'Is the server and database up?', responses: { 200: ok('OK', { status: 'ok' }) } },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', description: 'Paste only the access_token, no quotes and no word Bearer' } },
    schemas: {
      Error: {
        type: 'object',
        properties: { error: { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' } } } },
      },
    },
  },
};
