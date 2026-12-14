using HealthNest_DAO.DTOModels.Accounts;
using HealthNest_DAO.Entities;
using HealthNest_DAO.Enums;
using HealthNest_DAO.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_BusinessLogic.Utility;

public interface IAccountUpdateHandler
{
	string Role { get; }
	Type RequestType { get; }
	Task ApplyAsync(Account account, AccountUpdateRequest request, IUnitOfWork unitOfWork);
}

public class ParentUpdateHandler : IAccountUpdateHandler
{
	public string Role => AccountRole.Parent.ToString();
	public Type RequestType => typeof(UpdateParentModel);

	public async Task ApplyAsync(Account account, AccountUpdateRequest request, IUnitOfWork unitOfWork)
	{
		var model = (UpdateParentModel)request;
		var parent = await unitOfWork.GetRepository<Parent>().FindAsync(p => p.Id == account.Id);
		if (parent == null)
			throw new NotFoundException("Parent profile not found for this account.");

		parent.IncomeLevel = model.IncomeLevel;
		parent.RelationshipStatus = model.RelationshipStatus;
		unitOfWork.GetRepository<Parent>().Update(parent);
	}
}

public class StudentUpdateHandler : IAccountUpdateHandler
{
	public string Role => AccountRole.Student.ToString();
	public Type RequestType => typeof(UpdateStudentModel);

	public async Task ApplyAsync(Account account, AccountUpdateRequest request, IUnitOfWork unitOfWork)
	{
		var model = (UpdateStudentModel)request;
		var student = await unitOfWork.GetRepository<Student>().FindAsync(s => s.Id == account.Id);
		if (student == null)
			throw new NotFoundException("Student profile not found for this account.");

		student.Class = model.Class;
		unitOfWork.GetRepository<Student>().Update(student);
	}
}

public class AdminUpdateHandler : IAccountUpdateHandler
{
	public string Role => AccountRole.Admin.ToString();
	public Type RequestType => typeof(UpdateAdminModel);

	public async Task ApplyAsync(Account account, AccountUpdateRequest request, IUnitOfWork unitOfWork)
	{
		var model = (UpdateAdminModel)request;
		var admin = await unitOfWork.GetRepository<Admin>().FindAsync(s => s.Id == account.Id);
		if (admin == null)
			throw new NotFoundException("Admin profile not found for this account.");

		admin.Description = model.Description;
		unitOfWork.GetRepository<Admin>().Update(admin);
	}
}

public class SchoolNurseUpdateHandler : IAccountUpdateHandler
{
	public string Role => AccountRole.SchoolNurse.ToString();
	public Type RequestType => typeof(UpdateNurseModel);

	public async Task ApplyAsync(Account account, AccountUpdateRequest request, IUnitOfWork unitOfWork)
	{
		var model = (UpdateNurseModel)request;
		var nurse = await unitOfWork.GetRepository<Nurse>().FindAsync(s => s.Id == account.Id);
		if (nurse == null)
			throw new NotFoundException("Nurse profile not found for this account.");

		nurse.Description = model.Description;
		unitOfWork.GetRepository<Nurse>().Update(nurse);
	}
}