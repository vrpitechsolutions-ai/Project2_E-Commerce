import Notice from "../../../components/ui/Notice";
import { useNotice } from "../../../hooks/useNotice";
import InviteHero from "../components/Invite";
import OnboardingSteps from "../components/Onboarding";
import ReferralHeader from "../components/ReferralHeader";
import ReferralStats from "../components/ReferralStats";
import ReferralTable from "../components/RefferralTable";
import TierProgress from "../components/TierProgress";
import { referrals } from "../data/Referrals";

export default function ReferralPage() {
  const { message, show } = useNotice();

  return (
    <div>
      <ReferralHeader />
      <div className="mt-6 space-y-6 lg:space-y-8 lg:mt-8 "> 
        <InviteHero />
        <ReferralStats referrals={referrals} />
        <OnboardingSteps />
        <TierProgress invited={referrals.length} />
        <ReferralTable referrals={referrals} onAction={show} />
      </div>
      <Notice message={message} />
    </div>
  );
}