using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_DAO.Entities
{
	public partial class HealthcheckupeventStudent
	{
		public string SignUpId { get; set; } = null!;
		public string HealthcheckupeventId { get; set; } = null!;
		public string StudentId { get; set; } = null!;
		public string RegisteredByParent { get; set; } = null!;   //ParentId
		public string? CheckedBy { get; set; }  //NurseId
		public DateTime SignupDate { get; set; }
		public string? ResultSummary { get; set; }
		public string? Note { get; set; }
		public string? Status { get; set; } // e.g. "SignedUp", "Attended", "NoShow", "Completed"
		public DateTime UpdatedAt { get; set; }

		public virtual Healthcheckupevent Healthcheckupevent { get; set; } = null!;
		public virtual Student Student { get; set; } = null!;
		public virtual Parent Parent { get; set; } = null!;
		public virtual Nurse Nurse { get; set; } = null!;
	}
}
