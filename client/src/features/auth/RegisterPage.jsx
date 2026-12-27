import MainLayout from "../../layouts/MainLayout";
import RegisterForm from "./RegisterForm";
import registerImg from "../../assets/Register.png";

const RegisterPage = () => (
  <MainLayout>
    <div className="flex flex-col lg:flex-row w-full h-full min-h-0">
      <div className="hidden lg:flex flex-1 items-center justify-center">
        <div className="w-3/4 h-3/4 flex items-center justify-center">
          <img src={registerImg} alt="" />
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <RegisterForm />
      </div>
    </div>
  </MainLayout>
);

export default RegisterPage;
