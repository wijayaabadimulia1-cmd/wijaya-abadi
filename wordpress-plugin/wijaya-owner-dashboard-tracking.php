<?php
/**
 * Plugin Name: Wijaya Owner Dashboard WhatsApp Tracking
 * Description: Records WhatsApp button clicks from Wijaya Abadi Mulia WordPress pages in the owner dashboard.
 * Version: 1.2.0
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('wp_enqueue_scripts', static function () {
    if (is_admin()) {
        return;
    }

    wp_enqueue_script(
        'wijaya-owner-dashboard-whatsapp-tracking',
        plugin_dir_url(__FILE__) . 'tracking.js',
        [],
        '1.2.0',
        true
    );
});
