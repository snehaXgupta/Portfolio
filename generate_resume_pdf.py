import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_RIGHT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont


def _register_fonts():
    """Register Arial / Calibri if available on Windows for full Unicode support, else fall back to Helvetica."""
    win_fonts = os.path.join(os.environ.get('WINDIR', r'C:\Windows'), 'Fonts')
    candidates = [
        ('ResumeSans', 'arial.ttf', 'arialbd.ttf', 'ariali.ttf', 'arialbi.ttf'),
        ('ResumeSans', 'calibri.ttf', 'calibrib.ttf', 'calibrii.ttf', 'calibriz.ttf'),
    ]
    for family, reg, bold, ital, bi in candidates:
        paths = [os.path.join(win_fonts, f) for f in (reg, bold, ital, bi)]
        if all(os.path.exists(p) for p in paths):
            pdfmetrics.registerFont(TTFont(family, paths[0]))
            pdfmetrics.registerFont(TTFont(f'{family}-Bold', paths[1]))
            pdfmetrics.registerFont(TTFont(f'{family}-Oblique', paths[2]))
            pdfmetrics.registerFont(TTFont(f'{family}-BoldOblique', paths[3]))
            pdfmetrics.registerFontFamily(
                family,
                normal=family,
                bold=f'{family}-Bold',
                italic=f'{family}-Oblique',
                boldItalic=f'{family}-BoldOblique',
            )
            return family, f'{family}-Bold', f'{family}-Oblique', True
    return 'Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', False


def create_resume(output_path):
    font_reg, font_bold, font_ital, has_unicode = _register_fonts()
    arrow = '&rarr;' if has_unicode else '->'

    # Letter size: 612 x 792 points. Margins: 34pt (~0.47 inch) for clean 1-page fit
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        leftMargin=34,
        rightMargin=34,
        topMargin=30,
        bottomMargin=28,
    )

    styles = getSampleStyleSheet()

    name_style = ParagraphStyle(
        'ResumeName',
        parent=styles['Normal'],
        fontName=font_bold,
        fontSize=20,
        leading=23,
        textColor=colors.HexColor('#000000'),
    )

    contact_style = ParagraphStyle(
        'ResumeContact',
        parent=styles['Normal'],
        fontName=font_reg,
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#1a1a1a'),
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Normal'],
        fontName=font_bold,
        fontSize=10.8,
        leading=13,
        textColor=colors.HexColor('#000000'),
        spaceBefore=7,
        spaceAfter=2,
    )

    body_bold = ParagraphStyle(
        'BodyBold',
        parent=styles['Normal'],
        fontName=font_bold,
        fontSize=9.3,
        leading=11.8,
        textColor=colors.HexColor('#000000'),
    )

    body_italic = ParagraphStyle(
        'BodyItalic',
        parent=styles['Normal'],
        fontName=font_ital,
        fontSize=9,
        leading=11.5,
        textColor=colors.HexColor('#222222'),
    )

    body_text = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName=font_reg,
        fontSize=8.8,
        leading=11.5,
        textColor=colors.HexColor('#222222'),
    )

    right_bold = ParagraphStyle('RightBold', parent=body_bold, alignment=TA_RIGHT)
    right_italic = ParagraphStyle('RightItalic', parent=body_italic, alignment=TA_RIGHT)
    right_text = ParagraphStyle('RightText', parent=body_text, alignment=TA_RIGHT)

    bullet_style = ParagraphStyle(
        'BulletCustom',
        parent=styles['Normal'],
        fontName=font_reg,
        fontSize=8.5,
        leading=11.2,
        textColor=colors.HexColor('#222222'),
        leftIndent=12,
        firstLineIndent=-9,
        spaceBefore=1.5,
    )

    compact_table_style = TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 1),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ])

    story = []

    # 1. Header
    story.append(Paragraph("Sneha Gupta", name_style))
    story.append(Spacer(1, 3))

    contact_p1 = "Lucknow, UP &nbsp;&nbsp;&bull;&nbsp;&nbsp; +91 8840128757"
    contact_p2 = (
        '<a href="mailto:shubhigupta1078@gmail.com"><u>shubhigupta1078@gmail.com</u></a>'
        ' &nbsp;&nbsp;&bull;&nbsp;&nbsp; '
        '<a href="https://www.linkedin.com/in/sneha-gupta-8701d1078/"><u>linkedin.com/in/sneha-gupta-8701d1078/</u></a>'
        ' &nbsp;&nbsp;&bull;&nbsp;&nbsp; '
        '<a href="https://github.com/snehaXgupta"><u>github.com/snehaXgupta</u></a>'
    )
    story.append(Paragraph(contact_p1, contact_style))
    story.append(Paragraph(contact_p2, contact_style))
    story.append(Spacer(1, 3))

    def add_section(title):
        story.append(Paragraph(title, section_heading))
        story.append(HRFlowable(width="100%", thickness=0.75, color=colors.HexColor('#000000'), spaceBefore=1, spaceAfter=4))

    # 2. Education
    add_section("Education")
    edu_data = [
        [Paragraph("<b>University of Lucknow, Lucknow</b>", body_bold), Paragraph("2022 &ndash; 2026", right_bold)],
        [Paragraph("<i>Bachelor of Technology, Computer Science and Engineering</i>", body_italic), Paragraph("(CGPA: 8.4/10)", right_text)],
    ]
    t_edu = Table(edu_data, colWidths=[404, 140])
    t_edu.setStyle(compact_table_style)
    story.append(t_edu)

    # 3. Experience
    add_section("Experience")

    exp1_data = [
        [Paragraph("<b>Simpel Techlabs</b>", body_bold), Paragraph("April 2026 &ndash; Present", right_bold)],
        [Paragraph("<i>Jr. Software Developing Engineer (Full Stack)</i>", body_italic), Paragraph("Lucknow", right_italic)],
    ]
    t_exp1 = Table(exp1_data, colWidths=[394, 150])
    t_exp1.setStyle(compact_table_style)
    story.append(t_exp1)
    story.append(Paragraph("&bull; Engineered <b>Prahari</b> from scratch using PHP Laravel and MySQL, implementing authentication, RBAC, inventory modules, query optimizations, and an <b>SMS notification pipeline</b>.", bullet_style))
    story.append(Paragraph("&bull; Built a full-stack <b>Complaint Management System</b> using <b>React, Node.js/Express, and MongoDB</b> with JWT/RBAC security and a multi-stage <b>8D/CAPA</b> investigation and approval workflow.", bullet_style))
    story.append(Paragraph("&bull; Integrated a <b>WhatsApp Cloud API</b> chatbot for real-time complaint intake alongside queued <b>Nodemailer</b> email alerts, audit logging, and automated <b>PDF</b> compliance reporting.", bullet_style))
    story.append(Spacer(1, 3))

    exp2_data = [
        [Paragraph("<b>Codevirus Security</b>", body_bold), Paragraph("June 2025 &ndash; July 2025", right_bold)],
        [Paragraph("<i>Web Developer Intern</i>", body_italic), Paragraph("Lucknow", right_italic)],
    ]
    t_exp2 = Table(exp2_data, colWidths=[394, 150])
    t_exp2.setStyle(compact_table_style)
    story.append(t_exp2)
    story.append(Paragraph("&bull; Built responsive UI modules for <b>AnantaDrive</b>, a cloud hosting platform, using <b>React.js</b> and <b>Tailwind CSS</b>.", bullet_style))
    story.append(Paragraph("&bull; Integrated <b>Node.js/Express.js</b> REST APIs and the <b>Razorpay</b> payment gateway, improving load times by <b>18%</b>.", bullet_style))

    # 4. Projects
    add_section("Projects")

    lunar_links = (
        '<a href="https://github.com/snehaXgupta/lunarlander-rl"><u>GitHub</u></a>'
        ' | '
        '<a href="https://huggingface.co/spaces/SnehawithWifi/lunarlander-rl-demo"><u>Live Demo</u></a>'
    )
    lunar_hdr = [
        [
            Paragraph("<b>LunarLander-RL</b> | <i>Python, PPO, Gymnasium, Pytest, GitHub Actions</i>", body_bold),
            Paragraph(lunar_links, right_text),
        ]
    ]
    t_lunar = Table(lunar_hdr, colWidths=[424, 120])
    t_lunar.setStyle(compact_table_style)
    story.append(t_lunar)
    story.append(Paragraph(f"&bull; Trained <b>PPO</b> agents on <b>LunarLander-v3</b> (3 seeds, 100 episodes each), proving hover-bonus reward hacking (<b>99% {arrow} 3%</b> success) and restoring <b>98%</b> success with <b>16% faster</b> landings via reward shaping.", bullet_style))
    story.append(Paragraph("&bull; Evaluated sensor-fault robustness (noise, height bias, frozen velocity causing <b>0%</b> success), deployed a live demo on <b>Hugging Face Spaces</b>, and automated <b>Pytest</b> and <b>pip-audit</b> in <b>GitHub Actions CI</b>.", bullet_style))
    story.append(Spacer(1, 3))

    manager_links = (
        '<a href="https://github.com/snehaXgupta/manager-agent"><u>GitHub</u></a>'
        ' | '
        '<a href="https://manager-agent-gedj.onrender.com/"><u>Live Demo</u></a>'
    )
    manager_hdr = [
        [
            Paragraph("<b>Manager Agent</b> | <i>PHP, Laravel, MySQL, Bootstrap, AJAX, jQuery, Ollama, Llama 3.1</i>", body_bold),
            Paragraph(manager_links, right_text),
        ]
    ]
    t_mgr = Table(manager_hdr, colWidths=[424, 120])
    t_mgr.setStyle(compact_table_style)
    story.append(t_mgr)
    story.append(Paragraph("&bull; Built and customized a Laravel/MySQL workforce management application with AI-driven analytics integration, covering requirement analysis, database design and end-to-end testing.", bullet_style))
    story.append(Paragraph("&bull; Migrated core schema to <b>Oracle Database</b> and implemented <b>PL/SQL</b> stored procedures and triggers for analytics.", bullet_style))

    # 5. Technical Skills
    add_section("Technical Skills")
    skills = [
        "<b>Languages:</b> Python, Java, JavaScript, TypeScript, PHP, SQL, PL/SQL",
        "<b>Backend:</b> Node.js, Express.js, Laravel, Spring Boot, REST APIs",
        "<b>Frontend:</b> React.js, Tailwind CSS, HTML, CSS",
        "<b>Databases:</b> MySQL, Oracle Database, MongoDB, PostgreSQL",
        "<b>Cloud &amp; Tools:</b> AWS (EC2, S3, IAM, VPC), Docker, GitHub Actions, Pytest, Git, Postman, Linux",
    ]
    for s in skills:
        story.append(Paragraph(s, body_text))

    # 6. Leadership & Volunteering
    add_section("Leadership &amp; Volunteering")
    vol_data = [
        [Paragraph("<b>AWS Cloud Club, University of Lucknow</b>", body_bold), Paragraph("2025 &ndash; 2026", right_bold)],
        [Paragraph("<i>AWS Cloud Captain</i>", body_italic), Paragraph("Lucknow", right_italic)],
    ]
    t_vol = Table(vol_data, colWidths=[404, 140])
    t_vol.setStyle(compact_table_style)
    story.append(t_vol)
    story.append(Paragraph("&bull; Organized and led <b>5+ hands-on AWS workshops and cloud events</b> covering cloud architecture and infrastructure fundamentals.", bullet_style))
    story.append(Paragraph("&bull; Mentored <b>200+ students</b> through practical cloud labs on <b>AWS EC2, S3, IAM, and VPC</b> setup, networking, and access management.", bullet_style))

    # 7. Certifications
    add_section("Certifications")
    cert_data = [
        [Paragraph("&bull; <b>AWS Certified Cloud Practitioner (<u>CLF-C02</u>)</b> &ndash; Amazon Web Services", bullet_style), Paragraph("2026 &ndash; 2029", right_text)],
        [Paragraph("&bull; <b>Postman API Fundamentals Student Expert</b> &ndash; Postman", bullet_style), Paragraph("", body_text)],
        [Paragraph("&bull; <b>Big Data</b> &ndash; Samsung Innovation Campus", bullet_style), Paragraph("", body_text)],
    ]
    t_cert = Table(cert_data, colWidths=[434, 110])
    t_cert.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 1),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(t_cert)

    doc.build(story)
    print(f"Successfully generated resume PDF at: {output_path}")


if __name__ == '__main__':
    target = os.path.abspath('assets/resume.pdf')
    create_resume(target)
