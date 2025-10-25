/** @jsxImportSource @emotion/react */

import { css } from '@emotion/react';
import { GetServerSidePropsContext } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { getUserByValidSessionToken } from '../../utils/database';

export const errorStyles = css`
  background-color: #c24b4b;
  color: white;
  padding: 5px;
  margin-top: 5px;
`;

export default function Register() {
  const [newPassword, setNewPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [errors, setErrors] = useState<{ message: string }[]>([]);

  const router = useRouter();

  // Client-side password validation
  function validatePasswordClient(password: string): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  async function updateHandler() {
    // Validate new password on client side first
    const passwordValidation = validatePasswordClient(newPassword);
    if (!passwordValidation.valid) {
      setErrors([{ message: passwordValidation.errors.join('. ') }]);
      return;
    }
    const updateResponse = await fetch('/api/profile/', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        currentPassword: currentPassword,
        newPassword: newPassword,
      }),
    });

    const updateResponseBody = await updateResponse.json();

    // if we have error show an error message
    if ('errors' in updateResponseBody) {
      setErrors(updateResponseBody.errors);
      return;
    }

    await router.push(`/profile`);
  }

  return (
    <div>
      <Head>
        <title>Edit Profile</title>
        <meta name="edit" content="edit or delete your profile" />
      </Head>
      <main>
        <h1>Edit Profile</h1>
        <div>
          <label>
            Current Password:
            <input
              type="password"
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.currentTarget.value);
              }}
            />
          </label>
          <label>
            New Password:
            <input
              type="password"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.currentTarget.value);
              }}
            />
          </label>
        </div>
        <div className="editProfile">
          <button onClick={() => updateHandler()}>Create New Password</button>
          <Link href="/profile">
            <button>Cancel</button>
          </Link>
        </div>
        {errors.map((error) => (
          <div css={errorStyles} key={`error-${error.message}`}>
            {error.message}
          </div>
        ))}
      </main>
    </div>
  );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const user = await getUserByValidSessionToken(
    context.req.cookies.sessionToken,
  );

  if (!user) {
    return {
      redirect: {
        destination: `/login?returnTo=/profile`,
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}
