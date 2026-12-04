using HealthNest_API.Helpers;
using HealthNest_BusinessLogic.Core;
using HealthNest_BusinessLogic.Interface;
using HealthNest_DAO.DTOModels;
using HealthNest_DAO.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySqlX.XDevAPI.Common;


namespace HealthNest_API.Controllers;

[ApiController]
[Route("api/health-checkup-event")]
[Authorize]
public class HealthCheckupEventController : Controller
{
	private readonly IHealthCheckupEventService _healthCheckupEventService;

	public HealthCheckupEventController(IHealthCheckupEventService healthCheckupEventService)
	{
		_healthCheckupEventService = healthCheckupEventService;
	}

	[HttpGet]
	public async Task<IActionResult> GetAllHealthCheckupEvent([FromQuery] HealthCheckupEventQuery request)
	{
		var result = await _healthCheckupEventService.GetAllHealthCheckupEvent(request);
		ApiResponseWrapper<PagingModel<ViewHealthCheckupEventDTO>> response = ApiResponseWrapper<PagingModel<ViewHealthCheckupEventDTO>>
			.Success(result, "Get all health checkup events successfully");
		return Ok(response);
	}

	[HttpGet("{id}")]
	public async Task<IActionResult> GetHealthCheckupEventById(string id)
	{
		var result = await _healthCheckupEventService.GetHealthCheckupEventById(id);
		ApiResponseWrapper<HealthCheckupEventDetailDTO> response = ApiResponseWrapper<HealthCheckupEventDetailDTO>
			.Success(result, "Get  health checkup event successfully with Id: "+id);

		return Ok(response);
	}

	[HttpPost]
	[Authorize(Roles = nameof(AccountRole.Admin))]
	public async Task<IActionResult> CreateHealthCheckup([FromBody] HealthCheckupEventCreateDTO request)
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

		string createdById = User.Claims.GetUserIdFromJwtToken();


		var result = await _healthCheckupEventService.CreateHealthCheckupAsync(request, createdById);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
					.Created(result, "Health checkup event created successfully");

		return StatusCode(201, response);
	}

	[HttpPut("{id}")]
	[Authorize(Roles = nameof(AccountRole.Admin))]
	public async Task<IActionResult> UpdateHealthCheckupById([FromBody] HealthCheckupEventUpdateDTO request, string id)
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

		var result = await _healthCheckupEventService.UpdateHealthCheckupEvent(request,id);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
					.Success(result, "Health checkup event updated successfully with id: "+id);

		return Ok(response);
	}

	[HttpDelete("{id}")]
	[Authorize(Roles = nameof(AccountRole.Admin))]
	public async Task<IActionResult> DeleteHealthCheckup(string id)
	{
	
		await _healthCheckupEventService.DeleteHealthCheckupEvent(id);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
					.Success(data:string.Empty,"Health checkup event deleted successfully");

		return Ok(response);
	}

	[HttpPatch("cancel/{id}")]
	[Authorize(Roles = nameof(AccountRole.Admin))]
	public async Task<IActionResult> CancelVaccineEvent(string id)
	{


		await _healthCheckupEventService.CancelHealthCheckupEvent(id);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
					.Success(string.Empty, "Healthcheckup event cancel successfully with id: " + id);

		return Ok(response);
	}
}
