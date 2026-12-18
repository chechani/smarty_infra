app_name = "smarty_group_manager"
app_title = "Smarty Group Manager"
app_publisher = "Smarty Software Pvt. Ltd."
app_description = "Reviewed WhatsApp group directory import, conflict resolution, and Frappe staging."
app_email = "support@smartysoftware.in"
app_license = "Proprietary"

add_to_apps_screen = [
    {
        "name": "smarty_group_manager",
        "logo": "/assets/smarty_group_manager/frontend/favicon.svg",
        "title": "Smarty Group Manager",
        "route": "/group-manager",
    }
]

website_route_rules = [
    {"from_route": "/group-manager/<path:app_path>", "to_route": "group_manager"},
    {"from_route": "/group-manager", "to_route": "group_manager"},
]
