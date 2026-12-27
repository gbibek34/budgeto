import MainLayout from "../../layouts/MainLayout";
import LoginForm from "./LoginForm";
import loginImg from "../../assets/Login.png";

const LoginPage = () => (
  <MainLayout>
    <div className="flex flex-col lg:flex-row w-full h-full min-h-0">
      <div className="flex-1 flex items-center justify-center p-8">
        <LoginForm />
      </div>
      <div className="hidden lg:flex flex-1 items-center justify-center">
        <div className="w-3/4 h-3/4 flex items-center justify-center">
          <img src={loginImg} alt="" />
        </div>
      </div>
    </div>
  </MainLayout>
);

export default LoginPage;
