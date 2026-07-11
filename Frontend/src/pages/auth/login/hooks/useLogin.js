import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { loginUser } from '../../../../authSlice';

// Schema validation
const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password should contain at least 8 characters")
});

export function useLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors }, setError } = useForm({
    resolver: zodResolver(loginSchema)
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/home');
    }
  }, [isAuthenticated, navigate]);

  // Show backend errors in the form
  useEffect(() => {
    if (error) {
      if (error.toLowerCase().includes('email')) {
        setError('email', { type: 'server', message: error });
      } else if (error.toLowerCase().includes('password')) {
        setError('password', { type: 'server', message: error });
      } else {
        setError('email', { type: 'server', message: error });
      }
    }
  }, [error, setError]);

  const onSubmit = (data) => {
    dispatch(loginUser(data));
  };

  return {
    showPassword,
    setShowPassword,
    loading,
    errors,
    register,
    handleSubmit,
    onSubmit,
  };
}
