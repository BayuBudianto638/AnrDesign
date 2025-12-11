// wwwroot/js/site.js

$(document).ready(function() {
    const sidebar = $('#main-sidebar');
    const content = $('#main-content');
    const toggleButton = $('#sidebar-toggle');
    const toggleIcon = $('#toggle-icon');
    const logoText = $('#logo-text');
    
    // --- Initial setup (Ensure icon matches initial expanded state) ---
    toggleIcon.removeClass('fa-bars fa-indent').addClass('fa-outdent'); 

    // --- Sidebar Toggle Logic ---
    toggleButton.on('click', function() {
        // Use the current width to determine the state
        const isCollapsed = sidebar.width() < 100; 
        
        const expandedWidth = '250px';
        const collapsedWidth = '80px'; 
        const linkText = $('.link-text');

        if (isCollapsed) {
            // EXPAND
            sidebar.css('width', expandedWidth);
            content.css('margin-left', expandedWidth);
            
            // Show texts and change icon
            logoText.css('opacity', '1');
            linkText.css('opacity', '1');
            toggleIcon.removeClass('fa-indent').addClass('fa-outdent'); 
        } else {
            // COLLAPSE
            sidebar.css('width', collapsedWidth);
            content.css('margin-left', collapsedWidth);
            
            // Hide texts and change icon
            logoText.css('opacity', '0'); 
            linkText.css('opacity', '0');
            toggleIcon.removeClass('fa-outdent').addClass('fa-indent');
        }
    });
});