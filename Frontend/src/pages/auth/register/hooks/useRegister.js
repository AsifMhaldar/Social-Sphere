import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { registerUser } from '../../../../authSlice';

// Schema validation
const signupSchema = z.object({
  firstName: z.string().min(3, "Name should contain at least 3 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password should contain at least 8 characters")
});

export function useRegister() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors }, setError } = useForm({
    resolver: zodResolver(signupSchema)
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
      } else {
        setError('firstName', { type: 'server', message: error });
      }
    }
  }, [error, setError]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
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
