import React from "react";
import { Container, Row, Col, Stack, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Shield } from "lucide-react";
import { BUSINESS, COMPLIANCE } from "../content/site";
import { SERVICE_AREAS } from "../content/cities";
import { ACCIDENT_RECOVERY, SERVICE_LINKS, SERVICE_SLUGS, servicePath } from "../content/services";
import { TOW_COST_CALCULATOR_PATH } from "../content/routes";
import { RoadLiftFooterNote } from "./RoadLiftPromo";

const footerStyles = `
  .footer-bg {
    background-color: #0f172a;
    color: #94a3b8;
  }

  .footer-bg a {
    color: #e2e8f0;
    text-decoration: none;
    transition: color 0.2s ease-in-out;
  }

  .footer-bg a:hover {
    color: #fbbf24;
    text-decoration: underline;
  }

  .footer-title {
    color: #ffffff;
    font-weight: 700;
    margin-bottom: 1.25rem;
    font-size: 1.05rem;
    line-height: 1.3;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .footer-bottom {
    border-top: 1px solid #1e293b;
    font-size: 0.875rem;
  }

  .footer-tagline {
    color: #cbd5e1;
  }

  .footer-phone {
    font-weight: 800;
    color: #fbbf24 !important;
    font-size: 1.15rem;
  }

  .service-area-pill {
    font-size: 0.8rem;
    background: rgba(255, 255, 255, 0.06);
    padding: 4px 10px;
    border-radius: 6px;
    margin-right: 6px;
    margin-bottom: 6px;
    display: inline-block;
    transition: background 0.2s ease;
  }

  .service-area-pill:hover {
    background: rgba(255, 255, 255, 0.12);
  }
`;

/**
 * Ontario TSSEA website disclosure (legal name, operating name, certificate,
 * maximum rate schedule). Renders only the details that have been filled in
 * from real MTO documents in src/content/site.ts.
 */
const ComplianceInfo = () => {
	const { legalName, operatingName, towOperatorCertificateNumber, certificateCopyPath, maximumRateSchedulePath } =
		COMPLIANCE;
	if (!legalName && !towOperatorCertificateNumber) return null;

	return (
		<Row className="mt-4">
			<Col>
				<h2 className="footer-title">Business &amp; Licensing Information</h2>
				<p className="small mb-1">
					{legalName && <>Legal name: {legalName} · </>}
					Operating name: {operatingName}
					{towOperatorCertificateNumber && <> · Ontario tow operator certificate no. {towOperatorCertificateNumber}</>}
				</p>
				<p className="small mb-0">
					{certificateCopyPath && <a href={certificateCopyPath}>View our tow operator certificate</a>}
					{certificateCopyPath && maximumRateSchedulePath && " · "}
					{maximumRateSchedulePath && <a href={maximumRateSchedulePath}>View our maximum rate schedule</a>}
				</p>
			</Col>
		</Row>
	);
};

const Footer: React.FC = () => {
	const currentYear = new Date().getFullYear();

	return (
		<>
			<style>{footerStyles}</style>

			<footer className="footer-bg pt-5 pb-4 mt-auto" role="contentinfo">
				<Container>
					<Row className="gy-4">
						{/* BRAND + CTA */}
						<Col lg={4} md={12}>
							<Link to="/" aria-label="Pixel Towing Home">
								<span className="h3 fw-bold text-warning">PIXEL</span>
								<span className="h3 fw-bold text-white ms-2">TOWING</span>
							</Link>

							<p className="mt-3 mb-4" style={{ maxWidth: "340px" }}>
								Trusted 24/7 towing & roadside assistance in Brampton and the GTA. Fast
								response. Safe towing. Fair pricing.
							</p>

							<Button
								href={BUSINESS.phoneHref}
									data-cta="footer-call-button"
								variant="warning"
								size="lg"
								className="fw-bold text-dark w-100 shadow-sm"
								aria-label="Call Pixel Towing Dispatch"
							>
								<Phone size={20} className="me-2" />
								Call {BUSINESS.phoneDisplay}
							</Button>

							<div className="d-flex align-items-center mt-3 text-white">
								<Shield size={16} className="text-success me-2" />
								<small>Licensed & Fully Insured Tow Operator</small>
							</div>
						</Col>

						{/* NAVIGATION */}
						<Col lg={2} md={6} xs={6}>
							<h2 className="footer-title">Navigation</h2>
							<Stack as="ul" gap={2} className="list-unstyled">
								<li>
									<Link to="/">Home</Link>
								</li>
								<li>
									<Link to="/services">Services</Link>
								</li>
								<li>
									<Link to="/contact">Contact</Link>
								</li>
								<li>
									<Link to="/contact">Get a Quote</Link>
								</li>
								<li>
									<Link to={TOW_COST_CALCULATOR_PATH}>Towing Cost Calculator</Link>
								</li>
								<li>
									<Link to="/review">Leave a Review</Link>
								</li>
								<li>
									<Link to="/about">About Pixel Towing</Link>
								</li>
								{/* No /sitemap.xml link: Google treated it as a page ("crawled – not
								    indexed"). robots.txt and Search Console already point to it. */}
							</Stack>
						</Col>

						{/* SERVICES */}
						<Col lg={3} md={6} xs={6}>
							<h2 className="footer-title">Our Services</h2>
							<Stack as="ul" gap={2} className="list-unstyled">
								<li>
									<Link to={ACCIDENT_RECOVERY.path}>{ACCIDENT_RECOVERY.label}</Link>
								</li>
								{SERVICE_SLUGS.map(slug => (
									<li key={slug}>
										<Link to={servicePath(slug)}>{SERVICE_LINKS[slug].label}</Link>
									</li>
								))}
							</Stack>
						</Col>

						{/* CONTACT + SERVICE AREAS */}
						<Col lg={3} md={12}>
							<h2 className="footer-title">Contact Dispatch</h2>

							<Stack gap={3}>
								<a href={BUSINESS.phoneHref} data-cta="footer-phone" className="d-flex align-items-center">
									<Phone size={18} className="me-3 text-warning" />
									<span className="footer-phone">{BUSINESS.phoneDisplay}</span>
								</a>

								<a href={`mailto:${BUSINESS.email}`} className="d-flex align-items-center">
									<Mail size={18} className="me-3 text-secondary" />
									{BUSINESS.email}
								</a>

								<div className="d-flex align-items-start">
									<MapPin size={18} className="me-3 mt-1 text-secondary" />
									<div>
										<strong className="text-white d-block mb-2">Service Areas:</strong>
										<div className="d-flex flex-wrap">
											{SERVICE_AREAS.map(area => (
												<Link key={area.path} to={area.path} className="service-area-pill">
													{area.name}
												</Link>
											))}
											<Link to="/locations" className="service-area-pill">
												All areas
											</Link>
										</div>
									</div>
								</div>
							</Stack>
						</Col>
					</Row>

					<ComplianceInfo />

					<div className="mt-4 text-center text-md-start small">
						<RoadLiftFooterNote />
					</div>

					{/* FOOTER BOTTOM */}
					<Row className="mt-5 pt-4 footer-bottom align-items-center">
						<Col md={6} className="text-center text-md-start mb-2 mb-md-0">
							© {currentYear} {BUSINESS.name}, Brampton, Ontario. All Rights Reserved.
						</Col>
						<Col md={6} className="text-center text-md-end">
							<small className="footer-tagline">Fast • Reliable • 24/7 Emergency Towing</small>
						</Col>
					</Row>
				</Container>
			</footer>
		</>
	);
};

export default Footer;
