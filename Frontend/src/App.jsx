import { Routes, Route, Navigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from './authSlice';
import { useEffect } from 'react';
import Login from './pages/auth/login/Login';
import Register from './pages/auth/register/Register';
import Home from './pages/home/Home';
import Explore from './pages/Explore';
import Notifications from './pages/Notifications';
import Messages from './pages/messages/Messages';
import Search from './pages/search/Search';
import Reels from './pages/reels/Reels';
import Trending from './pages/Trending';
import Profile from './pages/profile/Profile';
import Edit from './pages/edit/Edit';
import GetUseProfile from './pages/getUseProfile/GetUseProfile';
import Saved from './pages/Saved';
import Friends from './pages/friends/Friends';
import { CallProvider } from './context/CallProvider';
import { NotificationProvider } from './context/NotificationProvider';


function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, loading } = useSelector((state) => state.auth);

  // Check initial authentication
  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <CallProvider>
      <NotificationProvider>
        <Routes>
        {/* Public Routes */}
        <Route path="/" element={isAuthenticated ? <Navigate to="/home" /> : <Register />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/home" /> : <Login />} />

        <Route path="/home" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
        <Route path='/edit/:userId' element={isAuthenticated ? <Edit/> : <Navigate to='/edit'/>} />
        <Route path="/explore" element={isAuthenticated ? <Explore /> : <Navigate to="/login" />} />
        <Route path="/notifications" element={isAuthenticated ? <Notifications /> : <Navigate to="/login" />} />
        <Route path="/messages" element={isAuthenticated ? <Messages /> : <Navigate to="/login" />} />
        <Route path="/reels" element={isAuthenticated ? <Reels /> : <Navigate to="/login" />} />
        <Route path="/saved" element={isAuthenticated ? <Saved /> : <Navigate to="/login" />} />
        <Route path="/friends" element={isAuthenticated ? <Friends /> : <Navigate to="/login" />} />
        <Route path="/search" element={isAuthenticated ? <Search /> : <Navigate to="/login" />} />
        <Route path="/trending" element={isAuthenticated ? <Trending /> : <Navigate to="/login" />} />
        <Route path="/profile/:userId" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
        <Route path="/getUserProfile/:userId" element={isAuthenticated ? <GetUseProfile /> : <Navigate to="/login" />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </NotificationProvider>
    </CallProvider>
  );
}

export default App;
