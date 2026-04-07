import { BrowserRouter as Router } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import AuthModal from './components/auth/AuthModal';
import OnboardingModal from './components/common/OnboardingModal';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
    return (
        <>
            <Router>
                <AppRoutes />
                <AuthModal />
            </Router>
            <ToastContainer />
        </>
    );
}

export default App;
