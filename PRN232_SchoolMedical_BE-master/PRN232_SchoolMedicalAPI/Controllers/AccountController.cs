using HealthNest_BusinessLogic.Core;
using HealthNest_BusinessLogic.Interface;
using HealthNest_DAO.DTOModels;
using HealthNest_DAO.DTOModels.Accounts;
using HealthNest_DAO.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Org.BouncyCastle.Asn1.Ocsp;
using System.Security.Principal;

namespace HealthNest_API.Controllers;

[ApiController]
[Route("api/account")]
[Authorize]
public class AccountController : ControllerBase
{
	private readonly IAccountService _accountService;
	public AccountController(IAccountService accountService)
	{
		_accountService = accountService;
	}

	/// <summary>
	/// Get paginated list of accounts with filtering and sorting
	/// </summary>
	[HttpGet]
	public async Task<IActionResult> GetAccounts([FromQuery] AccountQuery request)
	{
		var accounts = await _accountService.GetAllAccount(request);
		ApiResponseWrapper<PagingModel<AccountViewModel>> response = ApiResponseWrapper<PagingModel<AccountViewModel>>
			.Success(accounts, "Get all accounts successful");
		return Ok(response);
	}

	[HttpGet("students")]
	[Authorize(Roles = nameof(AccountRole.Parent))]
	public async Task<IActionResult> LookupAllStudents([FromQuery] StudentQuery request)
	{
		var result = await _accountService.GetStudentAccountsAsync(request);
		return Ok(ApiResponseWrapper<StudentDetailModel>.Success(result, "Student found"));
	}

	/// <summary>
	/// Get account details by ID
	/// </summary>
	[HttpGet("{id}")]
	public async Task<IActionResult> GetAccountDetailById(string id)
	{
		var account = await _accountService.GetAccountDetailById(id);
		
		ApiResponseWrapper<AccountDetailModel> response = ApiResponseWrapper<AccountDetailModel>
			.Success(account, "Get account successfully with Id: "+id);

		return Ok(response);
	}

	[HttpGet("{parentId}/student")]
	public async Task<IActionResult> GetStudentListByParentId(string parentId)
	{
		var account = await _accountService.getStudentsByParentId(parentId);
		ApiResponseWrapper<List<StudentDetailModel>> response = ApiResponseWrapper<List<StudentDetailModel>>
			.Success(account, "Get Students account successfully with Parent Id: " + parentId);

		return Ok(response);
	}

	/// <summary>
	/// Create new account
	/// </summary>
	[HttpPost]
	public async Task<IActionResult> CreateAccount([FromBody] AccountCreateRequest request)
	{
		if (!ModelState.IsValid)
		{
			var errors = ModelState
			.Where(kvp => kvp.Value?.Errors.Count > 0)
			.ToDictionary(
				kvp => kvp.Key,
				kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
			);

			return BadRequest(ApiResponseWrapper<object>.ValidationError(errors));
		}

		string id = await _accountService.CreateNewAccount(request);
		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
			.Created(id, "Create Account Success, giving Id");

		return StatusCode(201, response);
	}

	[HttpPut("parent/{id}")]
	[Authorize(Roles = nameof(AccountRole.Parent) + "," + nameof(AccountRole.Admin))]
	public Task<IActionResult> UpdateParent(string id, [FromBody] UpdateParentModel request) => UpdateAsync(id, request);

	[HttpPut("student/{id}")]
	[Authorize(Roles = nameof(AccountRole.Student) + "," + nameof(AccountRole.Admin))]
	public Task<IActionResult> UpdateStudent(string id, [FromBody] UpdateStudentModel request) => UpdateAsync(id, request);

	[HttpPut("nurse/{id}")]
	[Authorize(Roles = nameof(AccountRole.SchoolNurse) + "," + nameof(AccountRole.Admin))]
	public Task<IActionResult> UpdateNurse(string id, [FromBody] UpdateNurseModel request) => UpdateAsync(id, request);

	[HttpPut("admin/{id}")]
	[Authorize(Roles = nameof(AccountRole.Admin))]
	public Task<IActionResult> UpdateAdmin(string id, [FromBody] UpdateAdminModel request) => UpdateAsync(id, request);




	/// <summary>
	/// Soft delete account
	/// </summary>
	[HttpDelete("{id}")]
	public async Task<IActionResult> DeleteAccount(string id)
	{
		await _accountService.SoftDeleteAccount(id);
		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
					.Success(data:string.Empty,"Delete Account Success with Id - " + id);
		return Ok(response);
	}

	/// <summary>
	/// Change account status
	/// </summary>
	[HttpPatch("{id}/status")]
	public async Task<IActionResult> ChangeAccountStatus(string id, [FromQuery] AccountStatus status)
	{
		await _accountService.ChangeAccountStatus(id, status);
		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
					.Success(string.Empty, "Change Account status Success with Id - " + id);

		return Ok(response);
	}


	private async Task<IActionResult> UpdateAsync(string id, AccountUpdateRequest request)
	{
		if (!ModelState.IsValid)
		{
			var errors = ModelState
				.Where(kvp => kvp.Value?.Errors.Count > 0)
				.ToDictionary(kvp => kvp.Key, kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray());
			return BadRequest(ApiResponseWrapper<object>.ValidationError(errors));
		}

		var callerId = User.FindFirst("AccountId")?.Value;
		if (string.IsNullOrEmpty(callerId))
			return Unauthorized();

		// You may edit your own account. Only an admin may edit someone else's.
		if (callerId != id && !User.IsInRole(nameof(AccountRole.Admin)))
			return Forbid();

		await _accountService.UpdateAccount(id, request);
		return Ok(ApiResponseWrapper<string>.Success(string.Empty, "Update Account Success with Id - " + id));
	}

}
