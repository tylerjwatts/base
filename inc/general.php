<?php

// Automatically allow all ACF blocks
function my_allowed_block_types($allowed_blocks, $post) {

    $acf_blocks = array();
    $registered_blocks = WP_Block_Type_Registry::get_instance()->get_all_registered();

    // Loop through registered blocks to find ACF blocks
    foreach ($registered_blocks as $name => $block) {
        if (strpos($name, 'acf/') === 0) {
            $acf_blocks[] = $name;
        }
    }

    // If you are targeting a specific post type, uncomment the following lines
    // if ($post->post_type === 'your_post_type') {
    //     return $acf_blocks;
    // }

    return $acf_blocks;
}

add_filter('allowed_block_types', 'my_allowed_block_types', 10, 2);



function custom_scripts() {

    if(!is_admin()) {
        // Enqueue custom styles
        wp_enqueue_style( 'custom-styles', get_stylesheet_directory_uri() . '/dist/assets/css/global.css', array(), '1.0.0', 'all' );
        wp_enqueue_style( 'style', get_stylesheet_directory_uri() . '/style.css', array(), '1.0.0', 'all' );
        
        // Enqueue modern JavaScript for modern browsers
        wp_enqueue_script( 'custom-scripts', get_stylesheet_directory_uri() . '/dist/assets/js/global.js', array( 'jquery' ), '1.0.0', true );
        
        // Add type="module" attribute to script tag for modern browsers
        add_filter('script_loader_tag', function($tag, $handle, $src) {
            if ('custom-scripts' === $handle) {
                // Check if browser supports ES modules
                $tag = str_replace(' src=', ' type="module" src=', $tag);
                // Add nomodule fallback for older browsers if needed
                // $tag .= '<script nomodule src="' . $src . '"></script>';
            }
            return $tag;
        }, 10, 3);
    }
    else {
        wp_enqueue_style( 'reds10-custom-editor-styles', get_stylesheet_directory_uri() . '/dist/assets/css/global-backend.css', array(), '1.0.0', 'all');
    }

    wp_localize_script('main', 'ajax_params', array('ajax_url' => admin_url('admin-ajax.php')));
}

add_action( 'wp_enqueue_scripts', 'custom_scripts' );
add_action( 'enqueue_block_editor_assets', 'custom_scripts' );


function remove_default_block_styles() {
    wp_dequeue_style( 'wp-block-library' );
    wp_dequeue_style( 'wp-block-library-theme' );
    wp_dequeue_style( 'wc-block-style' ); // Remove WooCommerce block CSS
}
add_action( 'wp_enqueue_scripts', 'remove_default_block_styles', 100 );
add_action( 'admin_enqueue_scripts', 'remove_default_block_styles', 100 );


add_filter('show_admin_bar', '__return_false');


  // localise script ajaxurl variable WP Rest API endpoint
function custom_ajaxurl() {
    echo '<script type="text/javascript">
        var ajaxurl = "' . admin_url('admin-ajax.php') . '";
    </script>';
}

add_action('wp_head', 'custom_ajaxurl');



function get_post_type_singular_name() {
    $post_type = get_post_type_object(get_post_type());
    return isset($post_type->labels->singular_name) ? $post_type->labels->singular_name : '';
}


// register nav menus array

function register_my_menus() {
    register_nav_menus(
        array(
            'header-menu' => __( 'Header Menu' ),
            'footer-menu-1' => __( 'Footer Menu 1' ),
            'footer-menu-2' => __( 'Footer Menu 2' ),
        )
    );
}

add_action( 'init', 'register_my_menus' );






// Add support for post thumbnails
add_theme_support('post-thumbnails');



function get_block_meta_classes($args = []) {
    $removeTopPadding = $args['remove_top_padding'] ?? get_field('remove_top_padding');
    $removeBottomPadding = $args['remove_bottom_padding'] ?? get_field('remove_bottom_padding');

    $classes = '';
    if ($removeTopPadding) {
        $classes .= ' pt-0';
    }
    if ($removeBottomPadding) {
        $classes .= ' pb-0';
    }

    return $classes;
}





function render_image($filename, $alt = '', $width = null, $height = null, $attributes = []) {
    $base_dir = get_template_directory() . '/dist/assets/images/';
    $base_url = get_template_directory_uri() . '/dist/assets/images/';
    $webp_filename = preg_replace('/\.(jpg|jpeg|png)$/i', '.webp', $filename);

    $src = $base_url . ltrim($filename, '/');
    $webp_src = file_exists($base_dir . ltrim($webp_filename, '/')) ? $base_url . ltrim($webp_filename, '/') : $src;

    $attrString = '';
    if ($width) {
        $attrString .= ' width="' . esc_attr($width) . '"';
    }
    if ($height) {
        $attrString .= ' height="' . esc_attr($height) . '"';
    }
    foreach ($attributes as $key => $value) {
        $attrString .= ' ' . esc_attr($key) . '="' . esc_attr($value) . '"';
    }

    $html = '<img src="' . esc_url($webp_src) . '" alt="' . esc_attr($alt) . '"' . $attrString . ' />';

    return $html;
}

/**
 * Ensure that page banner images are not lazy loaded.
 */
add_filter( 'wp_get_attachment_image_attributes', 'set_banner_image_loading_eager', 100, 3 );
function set_banner_image_loading_eager( $attr, $attachment, $size ) {
    if ( isset( $attr['class'] ) && strpos( $attr['class'], 'hero-carousel__image' ) !== false ) {
        $attr['loading'] = 'eager';
    }
    return $attr;
}


// Helper function to enqueue modern JavaScript
function enqueue_modern_script($handle, $src, $deps = array(), $ver = false, $in_footer = true) {
    wp_enqueue_script($handle, $src, $deps, $ver, $in_footer);
    
    // Add modern script attributes
    add_filter('script_loader_tag', function($tag, $script_handle, $script_src) use ($handle) {
        if ($handle === $script_handle) {
            // Add type="module" for modern browsers
            $tag = str_replace(' src=', ' type="module" src=', $tag);
            
            // Add async attribute for better performance
            $tag = str_replace('<script', '<script async', $tag);
        }
        return $tag;
    }, 10, 3);
}
