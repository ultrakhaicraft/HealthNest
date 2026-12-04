using HealthNest_DAO.Utilities;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_DAO.DTOModels
{
	public class ViewVaccineEventDTO
	{
		public string Id { get; set; } = null!;
		public string Title { get; set; } = null!;
		public DateTime DateOccurred { get; set; }
		public DateTime? DateSignupStart { get; set; }
		public DateTime? DateSignupEnd { get; set; }
		public string? Status { get; set; }
	}

	public class ViewVaccineEventDetailDTO
	{
		public string Id { get; set; } = null!;
		public string CreatedBy { get; set; } = null!;
		public string Title { get; set; } = null!;
		public string? ShortDescription { get; set; }
		public string? Content { get; set; }
		public DateTime DateOccurred { get; set; }
		public DateTime? DateSignupStart { get; set; }
		public DateTime? DateSignupEnd { get; set; }
		public string? Status { get; set; }
	}

	public class VaccineEventCreateDTO
	{

		[Required]
		public string Title { get; set; } = null!;
		[Required]
		public string? ShortDescription { get; set; }
		[Required]
		public string? Content { get; set; }

		public DateTime DateOccurred { get; set; }
		public DateTime DateSignupStart { get; set; }
		public DateTime DateSignupEnd { get; set; }

	}

	public class VaccineEventUpdateDTO : VaccineEventCreateDTO
	{
		public string? Status { get; set; }

	}

	public class VaccineEventQuery
	{
		public int PageIndex { get; set; } = 1; // Default to first page
		public int PageSize { get; set; } = 10; // Default to 10 items per page
		public bool SortByLatestDateOccurred { get; set; } = true; // Default to sort by latest date occurred
		public string? Status { get; set; } // Optional filter by status
	}
}
