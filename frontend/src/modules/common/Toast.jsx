import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const showSuccess = (msg) => toast.success(msg);
export const showError = (msg) => toast.error(msg || 'Something went wrong');
export const showInfo = (msg) => toast.info(msg);

const Toast = () => (
  <ToastContainer
    position="top-right"
    autoClose={3500}
    hideProgressBar={false}
    newestOnTop
    closeOnClick
    pauseOnHover
    theme="dark"
  />
);

export default Toast;
