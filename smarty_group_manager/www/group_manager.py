import frappe

no_cache = 1


def get_context(context):
    if frappe.session.user == "Guest":
        frappe.throw(
            frappe._("Please log in to access Smarty Group Manager."),
            frappe.PermissionError,
        )

    context.csrf_token = frappe.sessions.get_csrf_token()
    context.site_name = frappe.local.site
    context.current_user = frappe.session.user
