import { accountService } from "../../../feature/API/AccountService";
import { UserRole } from "../../../feature/Constant";
import { useAccountDetailModel } from "../../../feature/Hooks/Account/useAccountDetail";
import { AdminDetailModel, UpdateAdminModel } from "../../../models/AccountSubclassModels/AdminModel";
import styles from '../../../CSS/Components/UserProfile.module.css';
import { IconUser } from "../../../components/IconList";
import ProfileHeader from "../../../components/User_Profile/ProfileHeader";
import DefaultPfp from '../../../../public/DefaultUserPfp.jpg';
import AdminPersonalInfo from "../../../components/User_Profile/AdminPersonalInfo";



// --- User Profile Page Component ---
export default function AdminUserProfile() {
    const { AccountDetailModel: adminDetail, error: accountError, refetch: refetchAccount } =
        useAccountDetailModel(UserRole.Admin);


    //Update Parent User Profile
    const handleAccountUpdate = async (adminInfo: AdminDetailModel) => {

        const newPersonalInfo: UpdateAdminModel = {
            fullName: adminInfo.fullName!,
            email: adminInfo.email!,
            phoneNumber: adminInfo.phoneNumber!,
            role: adminInfo.role ?? '',
            address: adminInfo.address!,
            gender: adminInfo.gender!,
            avatarUrl: adminInfo.avatarUrl!,
            dateOfBirth: adminInfo.dateOfBirth,
            description: adminInfo.description!,

        }
        await accountService.update(adminInfo.id, newPersonalInfo);
        await refetchAccount();

    };

     return (
            <div className="container">
                <header className={styles.pageHeader}>
                    <IconUser className={styles.icon} /> User Profile
                </header>

                <ProfileHeader
                    name={adminDetail?.fullName ?? ""}
                    memberSince='7/2/2025'
                    avatarUrl={DefaultPfp}
                    role={adminDetail?.role ? "Administrator" : "N/A"}
                />

                <div className={styles.profileContentGrid}>
                    {adminDetail && (<AdminPersonalInfo account={adminDetail} onUpdate={handleAccountUpdate} />)}
                </div>
            </div>
        );
}

