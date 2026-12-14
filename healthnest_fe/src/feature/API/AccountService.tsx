//The goal is to call CRUD operations on the user API
import { AccountQuery, AccountViewModel, AccountDetailModel, AccountCreateRequest } from '../../models/AccountModel';
import { AdminDetailModel, UpdateAdminModel } from '../../models/AccountSubclassModels/AdminModel';
import { NurseDetailModel, UpdateNurseModel } from '../../models/AccountSubclassModels/NurseModel';
import { ParentDetailModel, UpdateParentModel } from '../../models/AccountSubclassModels/ParentModel';
import { StudentDetailModel, StudentViewModel, UpdateStudentModel } from '../../models/AccountSubclassModels/StudentModel';
import { PaginatedResponse, ApiResponseWrapper } from '../../models/ApiClientModel';
import { StudentLookupQuery } from '../../models/StudentLinkRequestModel';
import apiClient from '../ApiClient';
import { UserRole } from '../Constant';


export type AccountDetailBaseModel =
  | ParentDetailModel
  | StudentDetailModel
  | NurseDetailModel
  | AdminDetailModel;

export type AccountUpdateRequest =
  | UpdateParentModel
  | UpdateStudentModel
  | UpdateNurseModel
  | UpdateAdminModel;

const UPDATE_PATH: Record<UserRole, string> = {
  [UserRole.Parent]: 'parent',
  [UserRole.Student]: 'student',
  [UserRole.Nurse]: 'nurse',       // the enum value is 'SchoolNurse', the route segment is 'nurse'
  [UserRole.Admin]: 'admin',
};

// --- API Service Object ---
export const accountService = {
  /**
   * Fetches a paginated and filtered list of accounts. Can also be used to search for students.
   * @param {AccountQuery} params - The filtering and pagination options.
   * @returns {Promise<PaginatedResponse<AccountViewModel>>} A promise that resolves to the paginated data.
   */

  getAll: async (params: AccountQuery): Promise<PaginatedResponse<AccountViewModel>> => {

    const response = await apiClient.get<ApiResponseWrapper<PaginatedResponse<AccountViewModel>>>('/account', {
      params: params,
    });

    // The actual data we need is nested inside the `data` property
    return response.data.data;
  },

  /**
   * Fetches a single account detail by its ID.
   * @param {string} id - The ID of the account to fetch.
   * @returns {Promise<AccountDetailBaseModel>} A promise that resolves to the account data.
   * No Pagination
   */
  getDetailById: async (userId: string): Promise<AccountDetailBaseModel> => {
    const response = await apiClient.get<ApiResponseWrapper<AccountDetailBaseModel>>(`/account/${userId}`);
    console.log("userId: ", userId);
    console.log("Detail logged: ", response.data.data);
    return response.data.data;
  },

  /* 
  Fetch all student account that contain Parent Id
  Useful to check what student belong to which parent or use for a component that only list their student
  */
  getStudentFromParentId: async (parentId: string): Promise<StudentDetailModel[]> => {
    const response = await apiClient.get<ApiResponseWrapper<StudentDetailModel[]>>(`/account/${parentId}/student`);
    return response.data.data;
  },

  /**
   * find one student by exact email + date of birth
   * @param data - Student Query
   * @returns 
   */
  LookupAllStudents: async (data: StudentLookupQuery): Promise<StudentViewModel> => {
    const response = await apiClient.get<ApiResponseWrapper<StudentViewModel>>(`/account/students`, {
      params: data
    });
    return response.data.data;
  },

  /**
   * Creates a new account.
   * @param {AccountCreateRequest} accountData - The data for the new account.
   * @returns {Promise<string>} A promise that resolves to the newly created account data.
   */
  create: async (accountData: AccountCreateRequest): Promise<string> => {
    const response = await apiClient.post<ApiResponseWrapper<string>>('/account', accountData);
    return response.data.data;
  },

  /**
   * Updates an existing account.
   * @param {string} id - The ID of the account to update.
   * @param {AccountUpdateRequest} updateData - The fields to update.
   * @returns {Promise<string>} A promise that resolves to the updated account data.
   */
  update: async (id: string, updateData: AccountUpdateRequest): Promise<string> => {
    const { role, ...body } = updateData;       // the server reads the role from the database, so don't send it
    const response = await apiClient.put<ApiResponseWrapper<string>>(
      `/account/${UPDATE_PATH[role as UserRole]}/${id}`,
      body
    );
    return response.data.data;
  },

  /**
   * Deletes an account by its ID.
   * @param {string} userId - The ID of the account to delete.
   * @returns {Promise<string>} A promise that resolves when the deletion is successful.
   */
  remove: async (userId: string): Promise<string> => {
    const response = await apiClient.delete<ApiResponseWrapper<string>>('/account', {
      params: { userId },
    });

    return response.data.data;
  },


};

