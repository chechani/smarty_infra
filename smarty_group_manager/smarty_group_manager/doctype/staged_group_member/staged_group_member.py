from frappe.model.document import Document


class StagedGroupMember(Document):
    def validate(self):
        if not self.outreach_permission:
            self.outreach_permission = "Unknown"
