import frappe
from frappe.model.document import Document


class GroupImportBatch(Document):
    def validate(self):
        if not self.authorised_confirmed:
            frappe.throw("Authorised use confirmation is required before staging a batch.")
