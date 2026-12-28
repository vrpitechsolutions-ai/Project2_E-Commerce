import { Link } from "react-router";
import { ROUTES } from "../../utils/constants";

export default function Terms() {   
return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-700">Terms and Service</h2>
      <p className="text-sm text-slate-600">
        By participating in our referral program, you agree to the following terms and conditions:
      </p>


      <ul className="list-disc pl-5 text-sm text-slate-600">
        <li>You must be a registered user of our platform to participate in the referral program.</li>
        <li>Referrals must be new users who have not previously registered on our platform.</li>
        <li>Rewards will be credited to your account once the referred user completes the required actions.</li>
        <li>Any fraudulent or abusive behavior may result in disqualification from the referral program.</li>
        <li>We reserve the right to modify or terminate the referral program at any time without prior notice.</li>
      </ul>
      <Link to={ROUTES.referrals} className="hover:underline">Referral Page</Link> 

    </div>
  );
}